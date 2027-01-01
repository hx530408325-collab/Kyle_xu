#!/usr/bin/env python3
"""预抓 UN Comtrade 公共预览数据，生成静态快照 data/snapshot.json。

浏览器无法直连 Comtrade（无 CORS，带 Origin 返回空），所以由 GitHub Actions
每月定时在服务端抓取，页面只读同目录下的静态 JSON，离线也能查快照。
"""
import json
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from datetime import datetime, timedelta, timezone
from pathlib import Path

BASE = "https://comtradeapi.un.org/public/v1/preview/C"
OUT = Path(__file__).resolve().parent / "data" / "snapshot.json"
DELAY = 5.0  # 公开预览限流约每 3 秒 1 次，实测 4 秒仍偶发 429，留足余量
YEARS_TREND = [2021, 2022, 2023, 2024, 2025]
YEARS_MAIN = [2022, 2023, 2024, 2025]
ASEAN = [704, 764, 458, 360, 702, 608, 116, 418, 104, 96, 626]
CENTRAL_ASIA = [398, 860, 417, 762, 795]
MARKETS = ASEAN + CENTRAL_ASIA
KEEP_PARTNERS = set(MARKETS) | {0, 156, 643, 842, 392, 410, 356, 586, 496, 344, 158}

# 常用品类（五金小件 / 农机易损件 / 家纺工装 / 卫浴五金 / 电三轮相关）
PRODUCTS = [
    ("8205", "手工工具", "扳手 钳子 锤子 螺丝刀"),
    ("8207", "可互换工具（钻头批头）", "钻头 批头 铣刀"),
    ("8208", "机器用刀具", "刀片 切割刀"),
    ("8211", "刀具", "小刀 折叠刀"),
    ("9017", "绘图测量仪器（卷尺）", "卷尺 测量 水平尺"),
    ("3919", "自粘塑料胶带", "绝缘胶带 电工胶布"),
    ("3926", "其他塑料制品（扎带）", "扎带 尼龙扎带"),
    ("6116", "针织手套", "劳保手套 丁腈手套"),
    ("4015", "橡胶手套", "乳胶手套 丁腈"),
    ("6804", "砂轮切割片", "砂轮片 切割片 磨石"),
    ("8432", "整地播种农机", "犁 播种机 旋耕"),
    ("8433", "收割脱粒农机", "收割机 脱粒机"),
    ("8436", "其他农林牧机械", "农机 饲料机"),
    ("8701", "拖拉机", "拖拉机"),
    ("8711", "摩托车及电动车", "电动车 电三轮 摩托车"),
    ("8703", "乘用车（含电动）", "汽车 电动车"),
    ("6302", "床上用品", "床单 被套 家纺"),
    ("6211", "工装等服装", "工作服 校服 工装"),
    ("7324", "钢铁卫浴洁具", "卫浴 水槽"),
    ("8481", "龙头阀门", "水龙头 阀门 角阀"),
    ("8302", "贱金属附件", "挂件 合页 滑轨"),
    ("8544", "绝缘电线电缆", "电线 电缆"),
    ("8507", "蓄电池", "锂电池 电池"),
    ("9403", "其他家具", "家具 桌椅 柜"),
]

calls = 0
warnings = []


def fetch(freq, reporters, period, cmd, flow, partners=None):
    global calls
    params = {
        "reporterCode": ",".join(map(str, reporters)),
        "period": str(period),
        "cmdCode": cmd,
        "flowCode": flow,
        "partner2Code": 0,
        "customsCode": "C00",
        "motCode": 0,
        "maxRecords": 500,
    }
    if partners is not None:
        params["partnerCode"] = ",".join(map(str, partners))
    url = f"{BASE}/{freq}/HS?" + urllib.parse.urlencode(params, safe=",")
    for attempt in range(4):
        time.sleep(DELAY)
        calls += 1
        try:
            req = urllib.request.Request(url, headers={"User-Agent": "TradeRadarSnapshot/1.0"})
            with urllib.request.urlopen(req, timeout=40) as resp:
                payload = json.load(resp)
            rows = payload.get("data") or []
            if len(rows) >= 500:
                warnings.append(f"{period} {flow} {cmd}: 达到 500 条上限，结果可能不完整")
            return rows
        except urllib.error.HTTPError as err:
            if err.code == 429 and attempt < 3:
                wait = 15 * (attempt + 1)
                print(f"429 限流，等待 {wait}s 重试 {url}", flush=True)
                time.sleep(wait)
                continue
            warnings.append(f"{period} {flow} {cmd}: HTTP {err.code}")
            return []
        except Exception as err:  # noqa: BLE001
            if attempt < 3:
                time.sleep(8)
                continue
            warnings.append(f"{period} {flow} {cmd}: {err}")
            return []
    return []


def clean(rows, flow, period):
    """压缩成数组行: [reporter, partner, cmd, flow, period, usd, kg, qty, unit]"""
    out = []
    seen = {}
    for r in rows:
        if r.get("partner2Code") != 0 or r.get("customsCode") != "C00":
            continue
        if str(r.get("motCode")) != "0" or r.get("flowCode") != flow:
            continue
        usd = r.get("primaryValue")
        kg = r.get("netWgt") or None
        qty = r.get("qty")
        unit = r.get("qtyUnitCode")
        if not qty or not isinstance(unit, int) or unit < 2:
            qty, unit = None, None
        key = (r["reporterCode"], r["partnerCode"], r["cmdCode"])
        row = [r["reporterCode"], r["partnerCode"], r["cmdCode"], flow, str(period),
               usd, kg, qty, unit]
        if key in seen:  # 重复口径冲突则剔除
            if seen[key][5:] != row[5:]:
                seen[key] = None
            continue
        seen[key] = row
    return [v for v in seen.values() if v]


def trim_partners(rows, top=60):
    """每个 cmd 保留金额前 top 的伙伴 + 东盟/中亚等重点伙伴，避免快照过大。"""
    by_cmd = {}
    for row in rows:
        by_cmd.setdefault(row[2], []).append(row)
    kept = []
    for cmd_rows in by_cmd.values():
        cmd_rows.sort(key=lambda x: x[5] or 0, reverse=True)
        for i, row in enumerate(cmd_rows):
            if i < top or row[1] in KEEP_PARTNERS:
                kept.append(row)
    return kept


def main():
    snapshot = {
        "meta": {
            "generated_at": datetime.now(timezone(timedelta(hours=8))).isoformat(timespec="seconds"),
            "source": "UN Comtrade 公共预览（各国申报汇总）",
            "source_url": "https://comtrade.un.org/en/api-docs",
            "note": "统计单价=金额/净重，不等于成交价；缺报显示暂无，不补零；各国申报有滞后，最新统计期以页面标注为准。",
        },
        "products": [{"code": c, "name": n, "keywords": k} for c, n, k in PRODUCTS],
        "china_chapters": [],   # 中国进出口 HS 章 + TOTAL，伙伴=全球
        "china_partners": [],   # 中国进出口 TOTAL，按贸易伙伴
        "product_trend": [],    # 常用品类 中国进出口全球走势
        "product_partners": [], # 常用品类 中国出口目的地 / 进口来源地
        "market_chapters": [],  # 东盟/中亚进口 HS 章，伙伴=全球/中国
        "warnings": warnings,
    }

    for flow in ("X", "M"):
        for year in YEARS_MAIN:
            rows = fetch("A", [156], year, "AG2,TOTAL", flow, partners=[0])
            snapshot["china_chapters"] += clean(rows, flow, year)
            print(f"china_chapters {flow} {year}: {len(rows)}", flush=True)

    for flow in ("X", "M"):
        for year in YEARS_MAIN[-3:]:
            rows = fetch("A", [156], year, "TOTAL", flow)
            snapshot["china_partners"] += trim_partners(clean(rows, flow, year), top=80)
            print(f"china_partners {flow} {year}: {len(rows)}", flush=True)

    codes = ",".join(c for c, _, _ in PRODUCTS)
    for flow in ("X", "M"):
        for year in YEARS_TREND:
            rows = fetch("A", [156], year, codes, flow, partners=[0])
            snapshot["product_trend"] += clean(rows, flow, year)
            print(f"product_trend {flow} {year}: {len(rows)}", flush=True)

    # 品类伙伴分布：每年每方向两码一批（避免 500 上限截断）
    code_list = [c for c, _, _ in PRODUCTS]
    batches = [code_list[i:i + 2] for i in range(0, len(code_list), 2)]
    for flow in ("X", "M"):
        for year in (2025, 2024):
            got = 0
            for batch in batches:
                rows = fetch("A", [156], year, ",".join(batch), flow)
                rows = [r for r in clean(rows, flow, year) if r[1] != 0]
                snapshot["product_partners"] += trim_partners(rows, top=50)
                got += len(rows)
            print(f"product_partners {flow} {year}: {got}", flush=True)

    for year in (2025, 2024):
        for partner in (0, 156):
            for i in range(0, len(MARKETS), 4):
                group = MARKETS[i:i + 4]
                rows = fetch("A", group, year, "AG2,TOTAL", "M", partners=[partner])
                snapshot["market_chapters"] += clean(rows, "M", year)
            print(f"market_chapters {year} partner={partner} done", flush=True)

    total = sum(len(snapshot[k]) for k in snapshot if isinstance(snapshot[k], list) and k != "products")
    snapshot["meta"]["calls"] = calls
    snapshot["meta"]["rows"] = total
    if total < 500:
        print(f"数据太少（{total} 行），保留旧快照不覆盖", file=sys.stderr)
        return 1
    OUT.parent.mkdir(parents=True, exist_ok=True)
    tmp = OUT.with_suffix(".json.tmp")
    tmp.write_text(json.dumps(snapshot, ensure_ascii=False, separators=(",", ":")), encoding="utf-8")
    tmp.replace(OUT)
    print(f"完成: {calls} 次调用, {total} 行, {OUT.stat().st_size} 字节, 警告 {len(warnings)} 条")
    for w in warnings:
        print("WARN", w)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
