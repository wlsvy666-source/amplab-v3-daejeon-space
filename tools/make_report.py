# -*- coding: utf-8 -*-
# 앰플랩 V-3 결과 보고서(hwpx) 만들기
# 사용: python tools/make_report.py <저장할 경로.hwpx> [GitHub 주소]
# 한글 프로그램 없이 hwpx(OWPML) 를 직접 쓴다. 표 칸보다 긴 단어가 있으면 경고를 낸다
# (긴 단어가 칸보다 넓으면 한글이 단어 중간에서 줄을 바꾸기 때문).
import zipfile, random, sys, unicodedata
from xml.sax.saxutils import escape

OUT = sys.argv[1]
GITHUB = sys.argv[2] if len(sys.argv) > 2 else "(저장소 주소 기재 예정)"
SITE = "https://daejeon-startup-space-deadlines.wlsvy101k.workers.dev"

NS = ('xmlns:ha="http://www.hancom.co.kr/hwpml/2011/app" xmlns:hp="http://www.hancom.co.kr/hwpml/2011/paragraph" '
      'xmlns:hp10="http://www.hancom.co.kr/hwpml/2016/paragraph" xmlns:hs="http://www.hancom.co.kr/hwpml/2011/section" '
      'xmlns:hc="http://www.hancom.co.kr/hwpml/2011/core" xmlns:hh="http://www.hancom.co.kr/hwpml/2011/head" '
      'xmlns:hhs="http://www.hancom.co.kr/hwpml/2011/history" xmlns:hm="http://www.hancom.co.kr/hwpml/2011/master-page" '
      'xmlns:hpf="http://www.hancom.co.kr/schema/2011/hpf" xmlns:dc="http://purl.org/dc/elements/1.1/" '
      'xmlns:opf="http://www.idpf.org/2007/opf/" xmlns:ooxmlchart="http://www.hancom.co.kr/hwpml/2016/ooxmlchart" '
      'xmlns:hwpunitchar="http://www.hancom.co.kr/hwpml/2016/HwpUnitChar" xmlns:epub="http://www.idpf.org/2007/ops" '
      'xmlns:config="urn:oasis:names:tc:opendocument:xmlns:config:1.0"')
XML = '<?xml version="1.0" encoding="UTF-8" standalone="yes" ?>'
LANGS = ["HANGUL", "LATIN", "HANJA", "JAPANESE", "OTHER", "SYMBOL", "USER"]

# ---------- 글꼴 ----------
FONTS = [("함초롬바탕", "FCAT_MYUNGJO"), ("함초롬돋움", "FCAT_GOTHIC"), ("HY헤드라인M", "FCAT_GOTHIC"), ("HY중고딕", "FCAT_GOTHIC")]
BATANG, DOTUM, HEADLINE, JUNGGOTHIC = 0, 1, 2, 3

def fontfaces():
    fonts = "".join(f'<hh:font id="{i}" face="{f}" type="TTF" isEmbedded="0"><hh:typeInfo familyType="{t}" weight="6" proportion="0" contrast="0" strokeVariation="1" armStyle="1" letterform="1" midline="1" xHeight="1"/></hh:font>'
                    for i, (f, t) in enumerate(FONTS))
    return f'<hh:fontfaces itemCnt="{len(LANGS)}">' + "".join(f'<hh:fontface lang="{l}" fontCnt="{len(FONTS)}">{fonts}</hh:fontface>' for l in LANGS) + '</hh:fontfaces>'

def border_fill(i, line="NONE", width="0.12 mm", fill=None, top=None, bottom=None):
    t, b = top or (line, width), bottom or (line, width)
    x = (f'<hh:borderFill id="{i}" threeD="0" shadow="0" centerLine="NONE" breakCellSeparateLine="0">'
         '<hh:slash type="NONE" Crooked="0" isCounter="0"/><hh:backSlash type="NONE" Crooked="0" isCounter="0"/>'
         f'<hh:leftBorder type="{line}" width="{width}" color="#000000"/><hh:rightBorder type="{line}" width="{width}" color="#000000"/>'
         f'<hh:topBorder type="{t[0]}" width="{t[1]}" color="#000000"/><hh:bottomBorder type="{b[0]}" width="{b[1]}" color="#000000"/>'
         '<hh:diagonal type="SOLID" width="0.1 mm" color="#000000"/>')
    if fill:
        x += f'<hc:fillBrush><hc:winBrush faceColor="{fill}" hatchColor="#999999" alpha="0"/></hc:fillBrush>'
    return x + '</hh:borderFill>'

BORDERS = [
    border_fill(1), border_fill(2),
    border_fill(3, "SOLID"),                                   # 3 표 칸
    border_fill(4, "SOLID", fill="#D9D9D9"),                   # 4 표 머리 칸
    border_fill(5, "NONE", top=("DOUBLE_SLIM", "0.7 mm"), bottom=("DOUBLE_SLIM", "0.7 mm")),  # 5 제목 상자 (위아래 이중선)
    border_fill(6, "SOLID", fill="#F2F2F2"),                   # 6 강조 칸
]

# charPr: (높이, 글꼴, 굵게, 색)
CHARS = [
    (1150, BATANG, False, "#000000"),     # 0 본문
    (1150, BATANG, True,  "#000000"),     # 1 본문 굵게
    (2000, HEADLINE, False, "#000000"),   # 2 문서 제목
    (1500, HEADLINE, False, "#000000"),   # 3 Ⅰ. 대제목
    (1250, JUNGGOTHIC, False, "#000000"), # 4 1. 중제목
    (1000, BATANG, False, "#000000"),     # 5 표 글
    (1000, JUNGGOTHIC, False, "#000000"), # 6 표 머리
    (1000, BATANG, False, "#000000"),     # 7 ※ 참고
    (1150, BATANG, False, "#000000"),     # 8 부제
    (1000, BATANG, True,  "#000000"),     # 9 표 글 굵게
    (1250, BATANG, True,  "#000000"),     # 10 □ 항목
]
H = {i: c[0] for i, c in enumerate(CHARS)}

def char_pr(i, h, font, bold, color):
    seven = lambda v: " ".join(f'{l.lower()}="{v}"' for l in LANGS)
    return (f'<hh:charPr id="{i}" height="{h}" textColor="{color}" shadeColor="none" useFontSpace="0" useKerning="0" symMark="NONE" borderFillIDRef="2">'
            f'<hh:fontRef {seven(font)}/><hh:ratio {seven(100)}/><hh:spacing {seven(0)}/><hh:relSz {seven(100)}/><hh:offset {seven(0)}/>'
            + ('<hh:bold/>' if bold else '') +
            '<hh:underline type="NONE" shape="SOLID" color="#000000"/><hh:strikeout shape="NONE" color="#000000"/>'
            '<hh:outline type="NONE"/><hh:shadow type="NONE" color="#C0C0C0" offsetX="10" offsetY="10"/></hh:charPr>')

# paraPr: (정렬, 왼쪽 여백, 첫 줄(음수=내어쓰기), 위, 아래, 줄간격%, 다음과 함께)
PARAS = [
    ("LEFT", 0, 0, 0, 0, 160, 0),             # 0 본문
    ("CENTER", 0, 0, 0, 0, 150, 0),           # 1 가운데
    ("LEFT", 0, -1550, 700, 150, 160, 1),     # 2 □
    ("LEFT", 1300, -1300, 150, 0, 160, 0),    # 3 ○
    ("LEFT", 2600, -1000, 0, 0, 160, 0),      # 4 -
    ("LEFT", 0, 0, 2000, 600, 160, 1),        # 5 Ⅰ. 대제목
    ("LEFT", 0, 0, 1000, 300, 160, 1),        # 6 1. 중제목
    ("LEFT", 0, 0, 0, 0, 140, 0),             # 7 표 칸 왼쪽
    ("CENTER", 0, 0, 0, 0, 140, 0),           # 8 표 칸 가운데
    ("LEFT", 1300, -1150, 200, 100, 150, 0),  # 9 ※ 참고 (내어쓰기)
    ("RIGHT", 0, 0, 0, 0, 160, 0),            # 10 오른쪽
    ("LEFT", 0, -1300, 0, 0, 140, 0),         # 11 표 칸 안 목록 (내어쓰기)
]

def para_pr(i, align, left, intent, prev, nxt, line, keep):
    def margin(m):
        return (f'<hh:margin><hc:intent value="{intent*m}" unit="HWPUNIT"/><hc:left value="{left*m}" unit="HWPUNIT"/>'
                f'<hc:right value="0" unit="HWPUNIT"/><hc:prev value="{prev*m}" unit="HWPUNIT"/><hc:next value="{nxt*m}" unit="HWPUNIT"/></hh:margin>'
                f'<hh:lineSpacing type="PERCENT" value="{line}" unit="HWPUNIT"/>')
    return (f'<hh:paraPr id="{i}" tabPrIDRef="0" condense="0" fontLineHeight="0" snapToGrid="0" suppressLineNumbers="0" checked="0">'
            f'<hh:align horizontal="{align}" vertical="BASELINE"/><hh:heading type="NONE" idRef="0" level="0"/>'
            f'<hh:breakSetting breakLatinWord="KEEP_WORD" breakNonLatinWord="KEEP_WORD" widowOrphan="0" keepWithNext="{keep}" keepLines="0" pageBreakBefore="0" lineWrap="BREAK"/>'
            '<hh:autoSpacing eAsianEng="0" eAsianNum="0"/>'
            '<hp:switch><hp:case hp:required-namespace="http://www.hancom.co.kr/hwpml/2016/HwpUnitChar">' + margin(1) +
            '</hp:case><hp:default>' + margin(2) + '</hp:default></hp:switch>'
            '<hh:border borderFillIDRef="2" offsetLeft="0" offsetRight="0" offsetTop="0" offsetBottom="0" connect="0" ignoreMargin="0"/></hh:paraPr>')

def header_xml():
    return (XML + f'<hh:head {NS} version="1.4" secCnt="1">'
            '<hh:beginNum page="1" footnote="1" endnote="1" pic="1" tbl="1" equation="1"/><hh:refList>'
            + fontfaces() +
            f'<hh:borderFills itemCnt="{len(BORDERS)}">' + "".join(BORDERS) + '</hh:borderFills>'
            f'<hh:charProperties itemCnt="{len(CHARS)}">' + "".join(char_pr(i, *c) for i, c in enumerate(CHARS)) + '</hh:charProperties>'
            '<hh:tabProperties itemCnt="1"><hh:tabPr id="0" autoTabLeft="0" autoTabRight="0"/></hh:tabProperties>'
            f'<hh:paraProperties itemCnt="{len(PARAS)}">' + "".join(para_pr(i, *p) for i, p in enumerate(PARAS)) + '</hh:paraProperties>'
            '<hh:styles itemCnt="1"><hh:style id="0" type="PARA" name="바탕글" engName="Normal" paraPrIDRef="0" charPrIDRef="0" nextStyleIDRef="0" langID="1042" lockForm="0"/></hh:styles>'
            '</hh:refList><hh:compatibleDocument targetProgram="HWP201X"><hh:layoutCompatibility/></hh:compatibleDocument>'
            '<hh:docOption><hh:linkinfo path="" pageInherit="1" footnoteInherit="0"/></hh:docOption><hh:trackchageConfig flags="56"/></hh:head>')

# ---------- 본문 ----------
TEXT_W = 59528 - 8504 * 2   # 42520 (A4, 좌우 30mm)
CELL_PAD = 510 * 2
WARN = []

def em(s):
    """글자 폭을 글자 크기 단위로 어림한다 (한글·전각 1, 영문·숫자 0.55)."""
    w = 0
    for ch in s:
        if ch == " ":
            w += 0.3
        elif unicodedata.east_asian_width(ch) in ("W", "F") or "가" <= ch <= "힣":
            w += 1.0
        else:
            w += 0.55
    return w

def check_cell(text, width, height):
    cap = (width - CELL_PAD) / height
    for word in text.split():
        if em(word) > cap * 0.97:
            WARN.append(f"칸 폭 {cap:.1f}자 < 단어 '{word}' {em(word):.1f}자")

body = []

def runs(parts, default_char):
    if isinstance(parts, str):
        parts = [(parts, default_char)]
    return "".join(f'<hp:run charPrIDRef="{c}"><hp:t>{escape(t)}</hp:t></hp:run>' for t, c in parts)

def p_xml(parts, para=0, char=0, page_break=False):
    return (f'<hp:p id="0" paraPrIDRef="{para}" styleIDRef="0" pageBreak="{1 if page_break else 0}" columnBreak="0" merged="0">'
            + runs(parts, char) + '</hp:p>')

def P(parts, para=0, char=0, page_break=False): body.append(p_xml(parts, para, char, page_break))
def blank(): P("", 0, 0)
def H1(t, page_break=False): P(t, 5, 3, page_break)
def H2(t): P(t, 6, 4)
def SQ(head, rest=None):
    P([("□ " + head, 10)] + ([(" " + rest, 0)] if rest else []), 2, 10)
def CI(t, head=None): P(([("○ " + head + " : ", 1), (t, 0)] if head else [("○ " + t, 0)]), 3, 0)
def DA(t): P("- " + t, 4, 0)
def NOTE(t): P("※ " + t, 9, 7)

def cell(content, w, bf, header=False, center=False, col=0, row=0):
    paras = content if isinstance(content, list) else [content]
    char = 6 if header else 5
    xml = []
    for x in paras:
        text = x if isinstance(x, str) else "".join(t for t, _ in x)
        check_cell(text, w, H[char])
        para = 8 if (header or center) else (11 if text[:2] in ("① ", "② ", "③ ", "④ ", "- ") else 7)
        xml.append(p_xml(x, para, char))
    return (f'<hp:tc name="" header="{1 if header else 0}" hasMargin="0" protect="0" editable="0" dirty="0" borderFillIDRef="{bf}">'
            '<hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="CENTER" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">'
            + "".join(xml) + '</hp:subList>'
            f'<hp:cellAddr colAddr="{col}" rowAddr="{row}"/><hp:cellSpan colSpan="1" rowSpan="1"/>'
            f'<hp:cellSz width="{w}" height="1500"/><hp:cellMargin left="510" right="510" top="250" bottom="250"/></hp:tc>')

def table_xml(ws, trs, rows, bf=3, repeat=1):
    tid = random.randint(1000000000, 2000000000)
    return (f'<hp:tbl id="{tid}" zOrder="0" numberingType="TABLE" textWrap="TOP_AND_BOTTOM" textFlow="BOTH_SIDES" lock="0" dropcapstyle="None" pageBreak="CELL" repeatHeader="{repeat}" rowCnt="{rows}" colCnt="{len(ws)}" cellSpacing="0" borderFillIDRef="{bf}" noAdjust="0">'
            f'<hp:sz width="{sum(ws)}" widthRelTo="ABSOLUTE" height="{1500*rows}" heightRelTo="ABSOLUTE" protect="0"/>'
            '<hp:pos treatAsChar="1" affectLSpacing="0" flowWithText="1" allowOverlap="0" holdAnchorAndSO="0" vertRelTo="PARA" horzRelTo="PARA" vertAlign="TOP" horzAlign="LEFT" vertOffset="0" horzOffset="0"/>'
            '<hp:outMargin left="0" right="0" top="283" bottom="283"/><hp:inMargin left="510" right="510" top="250" bottom="250"/>'
            + "".join(trs) + '</hp:tbl>')

def TABLE(widths, rows, center_cols=(), head_col=False, header_row=True):
    total = sum(widths)
    ws = [int(TEXT_W * w / total) for w in widths]
    ws[-1] = TEXT_W - sum(ws[:-1])
    trs = []
    for r, row in enumerate(rows):
        tcs = []
        for c, content in enumerate(row):
            is_head = (header_row and r == 0) or (head_col and c == 0)
            tcs.append(cell(content, ws[c], 4 if is_head else 3, header=is_head, center=(c in center_cols), col=c, row=r))
        trs.append("<hp:tr>" + "".join(tcs) + "</hp:tr>")
    body.append('<hp:p id="0" paraPrIDRef="1" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"><hp:run charPrIDRef="5">'
                + table_xml(ws, trs, len(rows), repeat=1 if header_row else 0) + '</hp:run></hp:p>')

def TITLE_BOX(text):
    tc = (f'<hp:tc name="" header="0" hasMargin="0" protect="0" editable="0" dirty="0" borderFillIDRef="5">'
          '<hp:subList id="" textDirection="HORIZONTAL" lineWrap="BREAK" vertAlign="CENTER" linkListIDRef="0" linkListNextIDRef="0" textWidth="0" textHeight="0" hasTextRef="0" hasNumRef="0">'
          + p_xml(text, 1, 2) + '</hp:subList><hp:cellAddr colAddr="0" rowAddr="0"/><hp:cellSpan colSpan="1" rowSpan="1"/>'
          f'<hp:cellSz width="{TEXT_W}" height="3400"/><hp:cellMargin left="510" right="510" top="900" bottom="900"/></hp:tc>')
    body.append('<hp:p id="0" paraPrIDRef="1" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"><hp:run charPrIDRef="5">'
                + table_xml([TEXT_W], [f"<hp:tr>{tc}</hp:tr>"], 1, bf=5, repeat=0) + '</hp:run></hp:p>')

TB = lambda t: (t, 9)
TN = lambda t: (t, 5)

# ======================= 내용 =======================
TITLE_BOX("대전 창업공간 입주 공고 마감 알림 서비스 개발 결과 보고")
P([("앰플랩 동계 현장실습 개발 트랙 과제(V-3)", 8)], 1)
blank()
P([("2026. 12. 18.(금)", 8)], 10)
P([("한남대학교 행정학과  홍진표", 8)], 10)

# Ⅰ
H1("Ⅰ. 개요")
SQ("목적")
CI("대전 지역 창업공간 입주 모집 공고를 한곳에 모아 접수 마감이 가까운 순서로 제공함으로써, 창업자가 공고를 놓치지 않도록 지원")
SQ("수행 기간 : 2026. 12. 16.(수) ~ 12. 18.(금), 3일")
SQ("결과물")
CI(SITE, "서비스 주소")
CI(GITHUB, "소스 코드")
SQ("주요 결과")
CI("공고 출처 2곳 연계 : 창업진흥원 K-Startup, 대전일자리경제진흥원(이하 ‘진흥원’)")
CI("대전 입주 모집 공고 7건을 마감 임박 순으로 제공(2026. 12. 17. 기준)")
CI("성공 기준 8개 중 6개 달성, 1개 미달(첫 화면 속도), 1개 미측정")

# Ⅱ
H1("Ⅱ. 문제 정의")
H2("1. 현황 및 문제점")
SQ("대상 : 대전에서 사무 공간이 필요한 예비창업자, 창업 3년 이내 기업 대표, 대학 창업동아리")
SQ("불편 사항")
CI("입주 모집 공고가 기관별로 흩어져 있고, 모집 기간이 짧음")
CI("기관 누리집을 하나씩 확인해야 하며, 마감일은 공고를 열어야 확인 가능")
CI("마감 순으로 정리된 정보가 없어 접수 시기를 놓치는 경우 발생")

H2("2. 범위 설정")
TABLE([0.8, 2.3, 2.6], [
    ["단계", "범위", "설정 이유"],
    ["1단계", "창업 지원 공고 전체 → 입주(공간) 공고", "지원금·교육·행사를 모두 포함하면 범위가 넓음. 입주 공고는 기간이 짧아 놓쳤을 때 손실이 큼"],
    ["2단계", "전국 → 대전", "이용 대상이 분명한 지역부터 적용(다른 지역은 선택 메뉴로 제공)"],
    ["3단계", "전체 공고 → 모집 중인 공고, 마감 임박 순", "마감 누락 방지가 목적이므로 급한 공고를 우선 제공"],
], center_cols=(0,))
NOTE("제외 사항 : 행사·교육 공고, 회원 가입(로그인), 별도 데이터 저장소. 마감 누락 방지라는 핵심 문제와 직접 관련이 적어 제외함")

H2("3. 성공 기준 및 달성 결과")
TABLE([1.3, 2.1, 2.4, 0.8], [
    ["기준", "목표", "결과", "판정"],
    ["마감일 정확도", "원문과 100% 일치", "원문 대조 2건 모두 일치(12. 16.)", "달성"],
    ["누락 공고", "대전 입주 공고의 90% 이상 표시", "두 출처 합계 7건 중 7건 표시(12. 17.)", "달성"],
    ["오분류 공고", "10% 이하", "표시된 7건 모두 입주 모집 공고", "달성"],
    ["정렬", "마감 순서 100% 일치", "마감일 순서와 일치", "달성"],
    ["처리 속도", "첫 화면 3초, 이후 1초 이내", "첫 화면 4.3초, 이후 0.5~0.7초", "미달"],
    ["기관 서버 부담", "30분에 최대 5회 요청, 0.5초 간격", "설정값 및 자동 검증으로 확인", "달성"],
    ["탐색 시간", "수작업 대비 단축", "측정하지 못함", "미측정"],
    ["인증키 보호", "화면 노출 0회", "자동 검증 및 실제 응답으로 확인", "달성"],
], center_cols=(3,))

# Ⅲ
H1("Ⅲ. 추진 내용", page_break=True)
H2("1. 데이터 확보")
SQ("수집 대상 선정 경위")
CI("대전 소재 기관 게시판의 robots.txt(사이트 이용 규칙)를 확인한 결과, 대전창조경제혁신센터·대전테크노파크·대전시청은 자동 수집을 금지함")
CI("이에 따라 여러 기관의 공고가 모이는 창업진흥원 K-Startup 공식 오픈API를 기본 출처로 선정")
CI("이후 수집이 허용된 진흥원 게시판과 비교한 결과, K-Startup에 없는 대전 입주 공고 4건을 확인하여 출처로 추가")
TABLE([1.3, 2.4, 2.3], [
    ["출처", "수집 방법", "현황(12. 17.)"],
    ["창업진흥원 K-Startup", "공공데이터포털 공식 오픈API", "전국 모집 중 공고 122건"],
    ["진흥원", "사업공고 게시판(진행 중 목록 1쪽)", "진행 중 공고 12건, 마감 시각 제공"],
], center_cols=())

H2("2. 주요 기능")
CI("공고별 남은 기간(D-day) 표시 및 마감 임박 순 정렬")
CI("7일 이내 마감 공고 보기, 검색, 지역 선택(기본값 대전)")
CI("일정 등록(캘린더 파일 내려받기), 공고 원문 바로 가기")
CI("진흥원 공고는 접수 마감 시각까지 표시(예: 12월 31일 18시 마감)")

H2("3. 처리 절차")
TABLE([1.2, 4.2], [
    ["순서", "처리 내용"],
    ["① 공고 수집", "이용자가 접속하면 서버가 두 출처에서 모집 중인 공고를 받아 옴"],
    ["② 입주 공고 선별", "제목에 ‘입주’, ‘보육센터’, ‘창업공간’ 등의 단어가 있는 공고만 남기고, 행사·상담회 공고는 제외"],
    ["③ 마감 순 정렬", "마감이 지난 공고를 제외하고, 남은 기간이 짧은 순서로 정렬"],
    ["④ 임시 저장", "결과를 30분간 저장하여 기관 서버의 부담을 줄이고 응답 속도를 높임"],
], head_col=True)
NOTE("서버는 Cloudflare Worker(요청이 있을 때만 실행되는 소형 서버)를 사용하며, 무료 요금제로 운영함")

H2("4. 과제 조건 준수")
TABLE([1.5, 4], [
    ["과제 조건", "조치 내용"],
    ["로그인 사이트 제외", "로그인이 필요 없는 공식 API와 공개 게시판만 이용"],
    ["robots.txt 준수", "수집을 금지한 기관은 이용하지 않고, 진흥원은 허용 여부를 확인한 후 이용"],
    ["요청 간격 유지", "요청 사이 0.5초 간격, 1회 최대 5쪽, 30분 저장. 진흥원 게시판은 30분에 1쪽만 요청"],
    ["요청자 명시", "진흥원 요청 시 브라우저로 가장하지 않고, 서비스 이름과 주소를 밝힘"],
], head_col=True)

H2("5. 역할 분담 및 AI 도구 활용")
TABLE([1.1, 2.5, 2.3], [
    ["구분", "작성자 수행", "AI 도구(Claude) 활용"],
    ["범위·출처 결정", "과제 선택, 범위 설정, robots.txt 직접 확인, 출처 최종 결정", "후보 기관 조사, 공식 API 제안"],
    ["개발", "기능·화면 요구사항 제시, 휴대폰 화면 점검", "코드·화면·자동 검증 작성"],
    ["검증", "‘전국’ 공고 의미 확인 요청, 판단이 어려운 공고 5건 판정, 진흥원 비교 제안", "공고 원문 대조, 정확도 채점"],
    ["배포·보안", "계정 로그인 및 배포 승인, 인증키 직접 입력", "배포 명령 실행"],
], head_col=True)

# Ⅳ
H1("Ⅳ. 추진 중 애로사항 및 조치", page_break=True)
NOTE("애로사항별로 원인 가설을 세우고 3가지 이상의 조치를 시도한 결과를 정리함")
TABLE([1.4, 3.3, 1.3], [
    ["애로사항", "원인 가설 및 조치", "결과"],
    ["첫 후보 기관의 수집 금지", ["(가설) 하위 주소만 금지되었거나, 해당 기관만 금지", "① 하위 주소 규칙 확인", "② 사이트 최상위 규칙 확인", "③ 다른 대전 기관 규칙 확인", "④ 다른 공식 API(기업마당) 시험"], "공식 API로 전환"],
    ["개발 환경의 공공데이터포털 접속 차단", ["(가설) 작업 환경의 네트워크 정책", "① 데이터셋 안내 페이지 확인", "② 명세 파일 요청", "③ 공개 문서·공개 코드 비교"], "샘플 응답으로 우선 개발, 이후 항목 이름 9개 일치 확인"],
    ["승인된 인증키의 ‘미등록 키’ 오류", ["(가설) 요청 조건, 키 종류, 승인 반영 지연, 주소 버전", "① 조건 제거 후 재요청", "② 키 형식 검사", "③ 대기 후 재요청", "④ 포털 신청 화면의 주소 확인"], "주소 버전(01→02) 수정으로 해결"],
    ["화면 확인용 브라우저 설치 불가", ["(가설) 작업 환경 제한", "① 화면 코드 문법 검사", "② 가상 화면으로 동작 확인", "③ 미리보기 페이지 제작"], "동작과 모양을 나누어 확인"],
    ["‘전국’ 공고의 의미 불분명", ["(가설) ‘전국’은 공간 위치가 아니라 지원 자격", "① 공고 10건 원문 확인", "② 공고 글에서 위치 찾기", "③ 행사 공고 제외", "④ 실제 공고로 자동 검증"], "가설 확인, 9건 중 8건 위치 확인"],
    ["AI 분류 실험의 응답 오류", ["(가설) 모델별 응답 방식 차이", "① Gemma 4 시험", "② GLM-4.7 시험", "③ Llama 3.3 시험"], "Llama 3.3으로 52건 실험"],
    ["휴대폰 화면의 글자 넘침", ["(가설) 긴 글자의 줄바꿈 미적용", "① 화면 폭 3종 자동 검사", "② 칸 폭 고정", "③ 줄바꿈·말줄임 적용"], "넘침 0건"],
    ["첫 화면 속도 목표 미달", ["(가설) 서버 시작 지연 또는 공고 수신 시간", "① 첫 요청과 이후 요청 비교", "② 서버 시작 시간 확인(1ms)", "③ 처리 흐름 확인"], "미해결(원인은 공고 수신 시간)"],
    ["진흥원 공고가 서버에서만 0건", ["(가설) 주소 오류 또는 요청 형식 차이", "① 개인 컴퓨터로 요청(정상)", "② 수신 화면 확인(오류 화면)", "③ 요청자 정보 명시"], "해결"],
], center_cols=(2,))

H2("미해결 사항")
TABLE([1.5, 2.6, 1.9], [
    ["사항", "사유", "향후 조치"],
    ["기관 누리집에만 있는 공고", "수집을 금지한 기관은 규칙에 따라 이용하지 않음(진흥원 추가로 일부 해결)", "해당 기관에 데이터 제공(RSS·API) 요청"],
    ["K-Startup 공고의 마감 시각", "API에 시각 항목이 없고, 첨부파일은 수집 금지 페이지에만 있음", "원문 확인 안내 유지"],
    ["첫 화면 속도(4.3초)", "기관 서버에서 공고를 받는 시간", "정해진 시간마다 미리 수집"],
    ["제목에 ‘입주’가 없는 입주 공고", "제목만으로 선별하여 일부 누락(실험에서 4건)", "규칙과 AI 병행 분류"],
    ["탐색 시간 측정", "측정을 수행하지 못함", "이용자 5명 대상 측정"],
])

H2("참고 : AI 분류 실험(12. 17.)")
CI("단어 규칙 대신 AI가 공고를 읽고 분류할 경우의 정확도를 공고 52건으로 비교")
TABLE([2, 1, 2.6], [
    ["방법", "정답 수", "특징"],
    ["단어 규칙(현재 방식)", "46건", "제목에 ‘입주’가 없는 공고를 놓침"],
    ["AI(Llama 3.3 70B, 무료)", "48건", "판단이 어려운 공고를 입주 공고로 분류"],
    ["두 방법의 판단이 같은 경우", "42건 중 42건", "모두 정답. 판단이 다를 때만 사람이 확인하면 됨"],
], center_cols=(1,))
NOTE("판단이 어려운 공고 5건의 정답은 작성자가 직접 판정함")

# Ⅴ
H1("Ⅴ. 향후 계획", page_break=True)
H2("1. 단계별 계획")
TABLE([1.2, 0.9, 3.9], [
    ["구분", "기간", "주요 내용"],
    ["정확도 개선", "1~2주", ["- 수집이 허용된 기관 추가", "- 출처 간 중복 공고 통합", "- 규칙과 AI 병행 분류(판단이 다르면 ‘확인 필요’ 표시)"]],
    ["알림 제공", "1개월", ["- 마감 3일 전·1일 전 알림", "- 관심 공고 저장", "- 미리 수집하여 첫 화면 속도 개선"]],
    ["맞춤 제공", "이후", ["- 업력·연령 조건에 맞는 공고 제공", "- 지원 서류 점검표, 기관용 화면"]],
], center_cols=(0, 1))

H2("2. AI 분류 성능 개선 검토")
CI("현재 실험 모델은 무료 모델(Llama 3.3 70B)이며, 52건 중 48건을 맞힘")
CI("개선 방법 : 판단 예시 제공, 판단 기준 구체화, 다른 모델과 비교")
CI("유료 모델(Claude) 적용 시 예상 비용 : 새 공고 하루 20건 기준 월 약 250원(Haiku 5.5) ~ 약 1만 원(Opus 5.5)")
CI("같은 정답표(52건)로 성능을 비교한 후 도입 여부를 결정")
NOTE("예상 비용은 공식 가격표를 기준으로, 공고 1건당 입력 약 1,500토큰·출력 약 300토큰, 1달러 1,400원으로 가정한 값임. 실제 비용은 1.5~2배까지 늘어날 수 있음")

H2("3. 서비스 전체에서의 위치")
CI("창업자가 공간에 입주하기까지의 과정 중 첫 단계인 ‘찾기’에 해당함")
TABLE([1, 1, 1, 1, 1], [
    ["① 찾기", "② 고르기", "③ 준비", "④ 지원", "⑤ 입주 후"],
    [["【이번 결과】", "마감순 공고", "지역 선택"], ["조건별 맞춤", "‘확인 필요’ 표시"], ["서류 점검표", "원문 요약"], ["마감 알림", "일정 등록"], ["후속 지원사업", "연계 안내"]],
], center_cols=(0, 1, 2, 3, 4))
CI("공고를 찾지 못하거나 마감을 놓치면 이후 단계가 시작되지 않으므로 가장 먼저 개발함")
CI("알림, 맞춤 제공, 관심 공고 저장은 모두 정리된 공고 목록을 바탕으로 하므로, 이번 결과가 이후 기능의 기반이 됨")

H2("4. 현장실습 참여 시 추진 사항")
CI("실제 이용자 5명을 대상으로 탐색 시간을 측정하여 효과를 수치로 확인")
CI("AI 실험 결과를 바탕으로 규칙과 AI 병행 분류를 적용하여 누락 공고 감소")
CI("기관 누리집에만 있는 공고는 기관에 데이터 제공을 요청하는 방식으로 확대")

blank()
P("끝.", 10, 0)

# ---------- 쓰기 ----------
SEC_PR = ('<hp:secPr id="" textDirection="HORIZONTAL" spaceColumns="1134" tabStop="8000" tabStopVal="4000" tabStopUnit="HWPUNIT" outlineShapeIDRef="0" memoShapeIDRef="0" textVerticalWidthHead="0" masterPageCnt="0">'
          '<hp:grid lineGrid="0" charGrid="0" wonggojiFormat="0"/><hp:startNum pageStartsOn="BOTH" page="0" pic="0" tbl="0" equation="0"/>'
          '<hp:visibility hideFirstHeader="0" hideFirstFooter="0" hideFirstMasterPage="0" border="SHOW_ALL" fill="SHOW_ALL" hideFirstPageNum="0" hideFirstEmptyLine="0" showLineNumber="0"/>'
          '<hp:lineNumberShape restartType="0" countBy="0" distance="0" startNumber="0"/>'
          '<hp:pagePr landscape="WIDELY" width="59528" height="84188" gutterType="LEFT_ONLY"><hp:margin header="2834" footer="2834" gutter="0" left="8504" right="8504" top="5668" bottom="4252"/></hp:pagePr>'
          '<hp:footNotePr><hp:autoNumFormat type="DIGIT" userChar="" prefixChar="" suffixChar=")" supscript="0"/><hp:noteLine length="-1" type="SOLID" width="0.12 mm" color="#000000"/><hp:noteSpacing betweenNotes="283" belowLine="567" aboveLine="850"/><hp:numbering type="CONTINUOUS" newNum="1"/><hp:placement place="EACH_COLUMN" beneathText="0"/></hp:footNotePr>'
          '<hp:endNotePr><hp:autoNumFormat type="DIGIT" userChar="" prefixChar="" suffixChar=")" supscript="0"/><hp:noteLine length="14692344" type="SOLID" width="0.12 mm" color="#000000"/><hp:noteSpacing betweenNotes="0" belowLine="567" aboveLine="850"/><hp:numbering type="CONTINUOUS" newNum="1"/><hp:placement place="END_OF_DOCUMENT" beneathText="0"/></hp:endNotePr>'
          + "".join(f'<hp:pageBorderFill type="{t}" borderFillIDRef="1" textBorder="PAPER" headerInside="0" footerInside="0" fillArea="PAPER"><hp:offset left="1417" right="1417" top="1417" bottom="1417"/></hp:pageBorderFill>' for t in ("BOTH", "EVEN", "ODD"))
          + '</hp:secPr>')
first = (f'<hp:p id="0" paraPrIDRef="0" styleIDRef="0" pageBreak="0" columnBreak="0" merged="0"><hp:run charPrIDRef="0">{SEC_PR}'
         '<hp:ctrl><hp:colPr id="" type="NEWSPAPER" layout="LEFT" colCount="1" sameSz="1" sameGap="0"/></hp:ctrl></hp:run>'
         '<hp:run charPrIDRef="5"><hp:ctrl><hp:pageNum pos="BOTTOM_CENTER" formatType="DIGIT" sideChar="-"/></hp:ctrl></hp:run></hp:p>')
section = XML + f'<hs:sec {NS}>' + first + "".join(body) + '</hs:sec>'

TITLE = "대전 창업공간 입주 공고 마감 알림 서비스 개발 결과 보고"
content_hpf = (XML + f'<opf:package {NS} version="" unique-identifier="" id=""><opf:metadata><opf:title>{TITLE}</opf:title><opf:language>ko</opf:language>'
               '<opf:meta name="creator" content="text">홍진표</opf:meta></opf:metadata><opf:manifest>'
               '<opf:item id="header" href="Contents/header.xml" media-type="application/xml"/>'
               '<opf:item id="section0" href="Contents/section0.xml" media-type="application/xml"/>'
               '<opf:item id="settings" href="settings.xml" media-type="application/xml"/></opf:manifest>'
               '<opf:spine><opf:itemref idref="header" linear="yes"/><opf:itemref idref="section0" linear="yes"/></opf:spine></opf:package>')
container = (XML + '<ocf:container xmlns:ocf="urn:oasis:names:tc:opendocument:xmlns:container" xmlns:hpf="http://www.hancom.co.kr/schema/2011/hpf"><ocf:rootfiles>'
             '<ocf:rootfile full-path="Contents/content.hpf" media-type="application/hwpml-package+xml"/>'
             '<ocf:rootfile full-path="META-INF/container.rdf" media-type="application/rdf+xml"/></ocf:rootfiles></ocf:container>')
rdf = (XML + '<rdf:RDF xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#">'
       '<rdf:Description rdf:about=""><ns0:hasPart xmlns:ns0="http://www.hancom.co.kr/hwpml/2016/meta/pkg#" rdf:resource="Contents/header.xml"/></rdf:Description>'
       '<rdf:Description rdf:about="Contents/header.xml"><rdf:type rdf:resource="http://www.hancom.co.kr/hwpml/2016/meta/pkg#HeaderFile"/></rdf:Description>'
       '<rdf:Description rdf:about=""><ns0:hasPart xmlns:ns0="http://www.hancom.co.kr/hwpml/2016/meta/pkg#" rdf:resource="Contents/section0.xml"/></rdf:Description>'
       '<rdf:Description rdf:about="Contents/section0.xml"><rdf:type rdf:resource="http://www.hancom.co.kr/hwpml/2016/meta/pkg#SectionFile"/></rdf:Description>'
       '<rdf:Description rdf:about=""><rdf:type rdf:resource="http://www.hancom.co.kr/hwpml/2016/meta/pkg#Document"/></rdf:Description></rdf:RDF>')
version = (XML + '<hv:HCFVersion xmlns:hv="http://www.hancom.co.kr/hwpml/2011/version" tagetApplication="WORDPROCESSOR" major="5" minor="1" micro="0" buildNumber="1" os="1" xmlVersion="1.4" application="Hancom Office Hangul" appVersion="10, 0, 0, 11808 WIN32LEWindows_8"/>')
settings = (XML + '<ha:HWPApplicationSetting xmlns:ha="http://www.hancom.co.kr/hwpml/2011/app" xmlns:config="urn:oasis:names:tc:opendocument:xmlns:config:1.0"><ha:CaretPosition listIDRef="0" paraIDRef="0" pos="0"/></ha:HWPApplicationSetting>')
manifest = XML + '<odf:manifest xmlns:odf="urn:oasis:names:tc:opendocument:xmlns:manifest:1.0"/>'
prv = TITLE + "\r\n"

import xml.dom.minidom
for x in (header_xml(), section, content_hpf):
    xml.dom.minidom.parseString(x.encode("utf-8"))

with zipfile.ZipFile(OUT, "w") as z:
    z.writestr(zipfile.ZipInfo("mimetype"), "application/hwp+zip", compress_type=zipfile.ZIP_STORED)
    z.writestr(zipfile.ZipInfo("version.xml"), version, compress_type=zipfile.ZIP_STORED)
    for name, data in [("Contents/header.xml", header_xml()), ("Contents/section0.xml", section),
                       ("Contents/content.hpf", content_hpf), ("settings.xml", settings),
                       ("META-INF/container.xml", container), ("META-INF/container.rdf", rdf),
                       ("META-INF/manifest.xml", manifest)]:
        z.writestr(name, data, compress_type=zipfile.ZIP_DEFLATED)

print("저장:", OUT, "/ 문단", len(body))
print("칸 폭 경고", len(WARN), "건")
for w in WARN:
    print("  ", w)
