'use strict';
(async () => {
  // Every Korean phrase below goes through tr(); in English and Japanese it is looked up here. A test fails if one is missing.
  const L = ['en', 'ja'].includes(store.get('kt_alang')) ? store.get('kt_alang') : 'ko';
  const EN = {
    "확인 대기": "Needs review",
    "확정": "Confirmed",
    "드라이버 수락": "Driver accepted",
    "이동 중": "On the way",
    "도착": "Arrived",
    "탑승": "Guest on board",
    "완료": "Completed",
    "취소": "Cancelled",
    "노쇼": "No-show",
    "예약 접수": "Booking received",
    "수정": "Edit",
    "수정함": "Edited",
    "드라이버 거절": "Driver declined",
    "출발": "On the way",
    "노쇼 신고": "No-show reported",
    "삭제": "Delete",
    "복원": "Restore",
    "상태": "Status",
    "요금(센트)": "Fare (cents)",
    "예약금(센트)": "Deposit (cents)",
    "예약금 결제": "Deposit paid",
    "결제 완료": "Paid",
    "날짜": "Date",
    "시간": "Time",
    "이름": "Name",
    "전화": "Phone",
    "출발지": "Pickup",
    "도착지": "Drop-off",
    "항공사": "Airline",
    "항공편": "Flight",
    "요청": "Requests",
    "내부 메모": "Office notes",
    "다시 로그인해 주세요.": "Please sign in again.",
    "비밀번호 또는 설정 코드가 맞지 않습니다.": "The password or setup code is not correct.",
    "비밀번호는 10자 이상이어야 합니다.": "The password must have at least 10 characters.",
    "이미 설정이 끝났습니다. 로그인해 주세요.": "Setup is already done. Please sign in.",
    "요금을 먼저 입력해야 확정하거나 배정할 수 있습니다.": "Enter the fare before you confirm or assign this booking.",
    "요금을 확인해 주세요.": "Check the fare.",
    "드라이버를 먼저 배정해 주세요.": "Assign a driver first.",
    "활성 상태인 드라이버를 선택해 주세요.": "Choose an active driver.",
    "다른 곳에서 먼저 수정되었습니다. 최신 내용을 다시 열어 확인해 주세요.": "This was changed somewhere else first. Open it again to see the latest version.",
    "드라이버 번호를 입력해 주세요.": "Enter the driver number.",
    "드라이버 번호는 영문, 숫자, 하이픈만 쓸 수 있습니다.": "Driver numbers can only use letters, digits and hyphens.",
    "이미 있는 드라이버 번호입니다.": "This driver number is already in use.",
    "이 드라이버에게 진행 중인 예약이 있습니다. 먼저 다른 드라이버에게 넘겨 주세요.": "This driver still has open bookings. Give them to another driver first.",
    "시도가 너무 많습니다. 15분 뒤에 다시 해 주세요.": "Too many tries. Please wait 15 minutes.",
    "문제가 생겨 저장되지 않았습니다. 다시 시도해 주세요.": "Something went wrong and nothing was saved. Please try again.",
    "관리자": "Office",
    "처음 설정": "First setup",
    "관리자 로그인": "Office sign in",
    "비밀번호 두 개가 서로 다릅니다.": "The two passwords do not match.",
    "설정 코드": "Setup code",
    "새 비밀번호 (10자 이상)": "New password (at least 10 characters)",
    "비밀번호": "Password",
    "새 비밀번호 다시 입력": "New password again",
    "비밀번호 저장": "Save password",
    "로그인": "Sign in",
    "로그아웃": "Sign out",
    "예약": "Bookings",
    "예약 추가": "New booking",
    "요금": "Fares",
    "설정": "Settings",
    "연결이 없습니다. 화면이 최신이 아닐 수 있습니다.": "No connection. This screen may be out of date.",
    "이름, 전화, 예약 번호, 호텔": "Name, phone, code, hotel",
    "오늘": "Today",
    "내일": "Tomorrow",
    "7일": "7 days",
    "60일": "60 days",
    "시작일": "From",
    "종료일": "To",
    "검색": "Search",
    "보기": "Show",
    "진행 중": "Open",
    "미배정": "No driver",
    "전체": "All",
    "휴지통": "Deleted",
    "삭제한 예약입니다. 복원하면 드라이버 없이 \"확인 대기\"로 돌아옵니다.": "These bookings were deleted. A restored booking comes back without a driver, as “Needs review”.",
    "이 기간 밖에 확인 대기 예약이 {}건 있습니다. ": "Bookings that need review outside these dates: {}. ",
    "모두 보기": "Show all",
    "예약이 500건을 넘어 일부만 표시됩니다. 기간을 줄여 주세요.": "There are more than 500 bookings, so only some are shown. Choose fewer days.",
    "엑셀용 파일 받기 (CSV)": "Download for Excel (CSV)",
    "{}건 표시 · 확인 대기 총 {}건": "Shown: {} · Need review in total: {}",
    "이 조건에 맞는 예약이 없습니다.": "No bookings match.",
    "가는 편에 포함": "Included in outbound trip",
    "요금 입력 필요": "Fare needed",
    " · 결제 완료": " · Paid",
    "드라이버 {} {}": "Driver {} {}",
    "손님": "Customer",
    "{} · {} · 접수: {}": "{} · {} · From: {}",
    " · {}명 · 가방 {}": " · Guests {} · Bags {}",
    "{} {} 예약을 복원할까요?": "Restore booking {} {}?",
    "{} {} 예약을 영구 삭제할까요?\n손님 정보가 지워지며 되돌릴 수 없습니다.": "Permanently delete booking {} {}?\nThe customer details are erased and cannot be recovered.",
    "영구 삭제": "Delete forever",
    "열기": "Open",
    "{} {}\n{} {}\n\n이 예약을 삭제할까요?{}{}\n손님에게는 자동으로 알리지 않습니다. 휴지통에서 복원할 수 있습니다.": "{} {}\n{} {}\n\nDelete this booking?{}{}\nThe customer is not told automatically. You can restore it from “Deleted”.",
    "\n왕복이라 가는 편과 오는 편이 함께 삭제됩니다.": "\nThis is a round trip, so both legs are deleted.",
    "\n배정된 드라이버의 목록에서도 사라집니다.": "\nIt also disappears from the assigned driver's list.",
    "예약 ": "Booking ",
    "이 드라이버는 90분 안에 다른 예약이 있습니다: ": "This driver has another booking within 90 minutes: ",
    "그래도 배정하기": "Assign anyway",
    "메시지 내용": "Message text",
    "문자": "SMS",
    "이메일": "Email",
    "복사했습니다. LINE이나 카카오톡에 붙여 넣으세요.": "Copied. Paste it into LINE or KakaoTalk.",
    "글을 길게 눌러 복사해 주세요.": "Press and hold the text to copy it.",
    "복사 (LINE·카카오톡)": "Copy (LINE, KakaoTalk)",
    "접수: {} · {} · {}": "From: {} · {} · {}",
    "왕복 (오는 편)": "Round trip (return)",
    "왕복 (가는 편)": "Round trip (outbound)",
    "편도": "One way",
    "닫기": "Close",
    "{} → {} · {}명 · 가방 {} · 차량 {}": "{} → {} · Guests {} · Bags {} · Vehicles {}",
    " · 유아 카시트 {}": " · Infant seats {}",
    " · 부스터 {}": " · Boosters {}",
    "이 구간은 등록된 정액 요금이 없습니다.": "There is no fixed fare for this route.",
    "기존 요금표에서 장소 요금과 지역 요금이 서로 다릅니다.": "In the old price list, the fare for this place and the fare for its area do not match.",
    "차량당 5명 또는 가방 5개를 넘습니다.": "This is more than 5 guests or 5 bags per vehicle.",
    "요금을 정해야 합니다.": "The fare must be set.",
    " 요금을 입력해 주세요.": " Please enter the fare.",
    "공항 픽업 이코노미입니다. 신규 손님이면 예약금 $10을 요청하세요.": "Economy airport pickup. Ask new customers for a $10 deposit.",
    "요금 ($)": "Fare ($)",
    "전체 결제 완료": "Paid in full",
    "예약금 ($)": "Deposit ($)",
    "예약금 받음": "Deposit received",
    "예약 내용 수정": "Edit booking details",
    "전화 (+국가번호)": "Phone (+country code)",
    "손님 요청": "Customer requests",
    "지역이 바뀌면 요금은 자동으로 바뀌지 않습니다. 요금도 함께 확인해 주세요.": "The fare does not change by itself when the area changes. Check the fare too.",
    "내부 메모 (손님과 드라이버에게 보이지 않음)": "Office notes (hidden from customer and driver)",
    "저장": "Save",
    "예약 삭제": "Delete booking",
    "손님에게 메시지": "Message the customer",
    "예약 확정": "Booking confirmed",
    "드라이버 안내": "Driver details",
    "변경 기록": "History",
    "기록 보기": "Show history",
    "{}의 PIN: ": "PIN for {}: ",
    "이 PIN은 지금만 표시됩니다. 아래 안내를 드라이버 본인에게만 보내세요.": "This PIN is shown only now. Send the instructions below to this driver only.",
    "복사했습니다.": "Copied.",
    "설치 안내 복사 (영어·일본어·한국어)": "Copy setup instructions (English, Japanese, Korean)",
    "드라이버 번호": "Driver number",
    "전화 (+1로 시작)": "Phone (starts with +1)",
    "차량": "Vehicle",
    "번호판": "License plate",
    "드라이버 추가": "Add driver",
    " (비활성)": " (blocked)",
    "전화와 차량 정보 없음": "No phone or vehicle details",
    "정보 수정": "Edit details",
    "{}의 PIN을 새로 만들까요? 기존 PIN과 로그인은 바로 끊깁니다.": "Make a new PIN for {}? The old PIN and sign-in stop working right away.",
    "새 PIN": "New PIN",
    "{}의 접속을 막을까요?": "Block {} from signing in?",
    "접속 막기": "Block access",
    "다시 활성화": "Unblock",
    "{} {} 드라이버를 삭제할까요?\n로그인, 전화, 차량 정보가 지워지며 되돌릴 수 없습니다.\n지난 예약에는 이름만 남습니다.": "Delete driver {} {}?\nSign-in, phone and vehicle details are erased and cannot be recovered.\nOnly the name stays on past bookings.",
    "이코노미 편도": "Economy one way",
    "이코노미 왕복 총액": "Economy round trip total",
    "프리미엄 편도": "Premium one way",
    "프리미엄 왕복 총액": "Premium round trip total",
    "VIP 편도": "VIP one way",
    "VIP 왕복 총액": "VIP round trip total",
    "지역 선택": "Choose area",
    "전체 보기": "Show all",
    "지역을 고르면 그 지역의 모든 요금이 나옵니다. 바꾼 요금은 새 예약부터 바로 적용되고, 이미 받은 예약의 요금은 그대로입니다.": "Choose an area to see all its fares. A changed fare applies to new bookings right away. Existing bookings keep their fare.",
    "지역 1": "Area 1",
    "지역 2": "Area 2",
    "{} ↔ {} 저장했습니다. ": "{} ↔ {} saved. ",
    "정해야 할 요금 {}건 보기": "Show fares to decide ({})",
    "정해야 할 요금 {}건": "Fares to decide ({})",
    "예전 요금표에서 금액이 서로 맞지 않던 구간입니다. 맞는 금액을 누르면 저장됩니다.": "The old price list had conflicting amounts for these routes. Tap the right amount to save it.",
    "{} ↔ {} {} 요금을 ${}로 저장할까요?": "Save {} ↔ {} {} as ${}?",
    "다른 금액": "Other amount",
    "등록된 요금 {}개": "Fares saved: {}",
    "등록된 요금이 없습니다. 지역 2를 골라 추가하세요.": "No fares yet. Choose Area 2 to add one.",
    "요금 없음": "No fare",
    "바뀐 요금이 없습니다.": "No fares were changed.",
    "없음": "none",
    "{} ↔ {}\n{}\n\n저장할까요?": "{} ↔ {}\n{}\n\nSave?",
    "비워 두면 손님에게 \"요금 확인 후 안내\"로 표시됩니다.": "If you leave it empty, customers see “We will confirm the fare”.",
    "요금 저장": "Save fares",
    "목록으로": "Back to list",
    "새 예약 알림": "New booking alerts",
    "이 휴대폰으로 새 예약과 드라이버 응답 알림을 받습니다.": "Get alerts on this phone for new bookings and driver replies.",
    "알림이 켜졌습니다.": "Alerts are on.",
    "알림이 차단되어 있습니다. 휴대폰 설정에서 허용해 주세요.": "Alerts are blocked. Allow them in your phone settings.",
    "먼저 앱을 설치해야 합니다. iPhone: 공유 → 홈 화면에 추가 → 홈 화면에서 열기.": "Install the app first. iPhone: Share, Add to Home Screen, then open it from there.",
    "알림 켜기": "Turn on alerts",
    "소리 시험": "Test sound",
    "앱이 열려 있으면 버튼을 누를 때까지 큰 소리가 납니다. 앱이 닫혀 있거나 화면이 꺼져 있으면 휴대폰의 일반 알림 소리로 울리니, 휴대폰 알림 음량을 크게 해 두세요.": "While the app is open, a loud alarm rings until you tap the button. When the app is closed or the screen is off, your phone plays its normal notification sound, so keep the notification volume high.",
    "앱 주소": "App links",
    "필요할 때 복사해서 보내세요.": "Copy and send them when needed.",
    "손님 예약": "Customer booking",
    "드라이버 앱": "Driver app",
    "관리자 앱": "Office app",
    "{} 주소를 복사했습니다.": "Copied the {} link.",
    "주소를 길게 눌러 복사해 주세요.": "Press and hold the link to copy it.",
    "주소 복사": "Copy link",
    "저장했습니다.": "Saved.",
    "온라인 예약과 추가 요금": "Online booking and extra fees",
    "픽업 몇 시간 전에 마감": "Close online booking this many hours before pickup",
    "새벽처럼 온라인 예약을 받지 않는 시간대입니다.": "Hours when online booking is closed, such as late at night.",
    "마감 시작": "Closed from",
    "마감 끝": "Closed until",
    "추가 요금": "Extra fees",
    "유아 카시트 1개 ($)": "Infant seat, each ($)",
    "부스터 1개 ($)": "Booster seat, each ($)",
    "심야 11시~새벽 4시 ($)": "Late night, 11 PM to 4 AM ($)",
    "비밀번호를 바꿨습니다. 다른 기기의 관리자 로그인은 끊겼습니다.": "Password changed. Other devices were signed out.",
    "관리자 비밀번호 변경": "Change office password",
    "현재 비밀번호": "Current password",
    "변경": "Change",
    "새 예약이 들어왔습니다": "New booking",
    "소리 끄고 예약 보기": "Stop sound and open",
    "소리 끄기": "Stop sound",
    "화면을 누르면 소리가 납니다.": "Tap the screen for sound.",
    "Kingdom 관리자": "Kingdom Office",
    "드라이버 ": "Drivers",
    "배정 드라이버": "Driver",
    "드라이버  ": "Driver",
  };
  const JA = {
    "확인 대기": "確認待ち",
    "확정": "確定",
    "드라이버 수락": "ドライバー承諾",
    "이동 중": "移動中",
    "도착": "到着",
    "탑승": "乗車",
    "완료": "完了",
    "취소": "キャンセル",
    "노쇼": "ノーショー",
    "예약 접수": "予約受付",
    "수정": "編集",
    "수정함": "編集済み",
    "드라이버 거절": "ドライバー辞退",
    "출발": "出発",
    "노쇼 신고": "ノーショー報告",
    "삭제": "削除",
    "복원": "復元",
    "상태": "状態",
    "요금(센트)": "料金(セント)",
    "예약금(센트)": "デポジット(セント)",
    "예약금 결제": "デポジット支払い",
    "결제 완료": "支払い済み",
    "날짜": "日付",
    "시간": "時間",
    "이름": "名前",
    "전화": "電話",
    "출발지": "お迎え場所",
    "도착지": "行き先",
    "항공사": "航空会社",
    "항공편": "便名",
    "요청": "ご要望",
    "내부 메모": "社内メモ",
    "다시 로그인해 주세요.": "もう一度ログインしてください。",
    "비밀번호 또는 설정 코드가 맞지 않습니다.": "パスワードまたは設定コードが正しくありません。",
    "비밀번호는 10자 이상이어야 합니다.": "パスワードは10文字以上にしてください。",
    "이미 설정이 끝났습니다. 로그인해 주세요.": "設定はすでに完了しています。ログインしてください。",
    "요금을 먼저 입력해야 확정하거나 배정할 수 있습니다.": "確定または割り当ての前に、料金を入力してください。",
    "요금을 확인해 주세요.": "料金をご確認ください。",
    "드라이버를 먼저 배정해 주세요.": "先にドライバーを割り当ててください。",
    "활성 상태인 드라이버를 선택해 주세요.": "有効なドライバーを選んでください。",
    "다른 곳에서 먼저 수정되었습니다. 최신 내용을 다시 열어 확인해 주세요.": "他の場所で先に変更されました。もう一度開いて最新の内容をご確認ください。",
    "드라이버 번호를 입력해 주세요.": "ドライバー番号を入力してください。",
    "드라이버 번호는 영문, 숫자, 하이픈만 쓸 수 있습니다.": "ドライバー番号に使えるのは、英字、数字、ハイフンだけです。",
    "이미 있는 드라이버 번호입니다.": "このドライバー番号はすでに使われています。",
    "이 드라이버에게 진행 중인 예약이 있습니다. 먼저 다른 드라이버에게 넘겨 주세요.": "このドライバーには進行中の予約があります。先に他のドライバーへ割り当て直してください。",
    "시도가 너무 많습니다. 15분 뒤에 다시 해 주세요.": "試行回数が多すぎます。15分後にもう一度お試しください。",
    "문제가 생겨 저장되지 않았습니다. 다시 시도해 주세요.": "問題が発生し、保存されませんでした。もう一度お試しください。",
    "관리자": "管理者",
    "처음 설정": "初期設定",
    "관리자 로그인": "管理者ログイン",
    "비밀번호 두 개가 서로 다릅니다.": "2つのパスワードが一致しません。",
    "설정 코드": "設定コード",
    "새 비밀번호 (10자 이상)": "新しいパスワード(10文字以上)",
    "비밀번호": "パスワード",
    "새 비밀번호 다시 입력": "新しいパスワード(再入力)",
    "비밀번호 저장": "パスワードを保存",
    "로그인": "ログイン",
    "로그아웃": "ログアウト",
    "예약": "予約",
    "예약 추가": "予約を追加",
    "요금": "料金",
    "설정": "設定",
    "연결이 없습니다. 화면이 최신이 아닐 수 있습니다.": "接続がありません。画面が最新でない可能性があります。",
    "이름, 전화, 예약 번호, 호텔": "名前、電話、予約番号、ホテル",
    "오늘": "今日",
    "내일": "明日",
    "7일": "7日間",
    "60일": "60日間",
    "시작일": "開始日",
    "종료일": "終了日",
    "검색": "検索",
    "보기": "表示",
    "진행 중": "進行中",
    "미배정": "未割り当て",
    "전체": "すべて",
    "휴지통": "ごみ箱",
    "삭제한 예약입니다. 복원하면 드라이버 없이 \"확인 대기\"로 돌아옵니다.": "削除した予約です。復元すると、ドライバーなしの「確認待ち」に戻ります。",
    "이 기간 밖에 확인 대기 예약이 {}건 있습니다. ": "この期間外に確認待ちの予約が{}件あります。 ",
    "모두 보기": "すべて表示",
    "예약이 500건을 넘어 일부만 표시됩니다. 기간을 줄여 주세요.": "予約が500件を超えたため、一部だけ表示しています。期間を短くしてください。",
    "엑셀용 파일 받기 (CSV)": "Excel用ファイルをダウンロード(CSV)",
    "{}건 표시 · 확인 대기 총 {}건": "{}件を表示 · 確認待ち 合計{}件",
    "이 조건에 맞는 예약이 없습니다.": "条件に合う予約はありません。",
    "가는 편에 포함": "往路に含む",
    "요금 입력 필요": "料金の入力が必要",
    " · 결제 완료": " · 支払い済み",
    "드라이버 {} {}": "ドライバー {} {}",
    "손님": "お客様",
    "{} · {} · 접수: {}": "{} · {} · 受付:{}",
    " · {}명 · 가방 {}": " · {}名 · 荷物 {}",
    "{} {} 예약을 복원할까요?": "{} {} の予約を復元しますか?",
    "{} {} 예약을 영구 삭제할까요?\n손님 정보가 지워지며 되돌릴 수 없습니다.": "{} {} の予約を完全に削除しますか?\nお客様の情報が消去され、元に戻せません。",
    "영구 삭제": "完全に削除",
    "열기": "開く",
    "{} {}\n{} {}\n\n이 예약을 삭제할까요?{}{}\n손님에게는 자동으로 알리지 않습니다. 휴지통에서 복원할 수 있습니다.": "{} {}\n{} {}\n\nこの予約を削除しますか?{}{}\nお客様への自動連絡はありません。ごみ箱から復元できます。",
    "\n왕복이라 가는 편과 오는 편이 함께 삭제됩니다.": "\n往復のため、往路と復路の両方が削除されます。",
    "\n배정된 드라이버의 목록에서도 사라집니다.": "\n担当ドライバーの一覧からも消えます。",
    "예약 ": "予約 ",
    "이 드라이버는 90분 안에 다른 예약이 있습니다: ": "このドライバーには90分以内に別の予約があります: ",
    "그래도 배정하기": "それでも割り当てる",
    "메시지 내용": "メッセージの内容",
    "문자": "SMS",
    "이메일": "メール",
    "복사했습니다. LINE이나 카카오톡에 붙여 넣으세요.": "コピーしました。LINEまたはカカオトークに貼り付けてください。",
    "글을 길게 눌러 복사해 주세요.": "文章を長押ししてコピーしてください。",
    "복사 (LINE·카카오톡)": "コピー(LINE・カカオトーク)",
    "접수: {} · {} · {}": "受付:{} · {} · {}",
    "왕복 (오는 편)": "往復(復路)",
    "왕복 (가는 편)": "往復(往路)",
    "편도": "片道",
    "닫기": "閉じる",
    "{} → {} · {}명 · 가방 {} · 차량 {}": "{} → {} · {}名 · 荷物 {} · 車両 {}",
    " · 유아 카시트 {}": " · 乳児用シート {}",
    " · 부스터 {}": " · ブースター {}",
    "이 구간은 등록된 정액 요금이 없습니다.": "この区間には定額料金が登録されていません。",
    "기존 요금표에서 장소 요금과 지역 요금이 서로 다릅니다.": "以前の料金表で、施設の料金とエリアの料金が一致していません。",
    "차량당 5명 또는 가방 5개를 넘습니다.": "車両1台につき5名または荷物5個を超えています。",
    "요금을 정해야 합니다.": "料金を決める必要があります。",
    " 요금을 입력해 주세요.": " 料金を入力してください。",
    "공항 픽업 이코노미입니다. 신규 손님이면 예약금 $10을 요청하세요.": "エコノミーの空港お迎えです。新規のお客様には$10のデポジットをお願いしてください。",
    "요금 ($)": "料金($)",
    "전체 결제 완료": "全額支払い済み",
    "예약금 ($)": "デポジット($)",
    "예약금 받음": "デポジット受領済み",
    "예약 내용 수정": "予約内容を編集",
    "전화 (+국가번호)": "電話(+国番号)",
    "손님 요청": "お客様のご要望",
    "지역이 바뀌면 요금은 자동으로 바뀌지 않습니다. 요금도 함께 확인해 주세요.": "エリアを変更しても料金は自動で変わりません。料金もご確認ください。",
    "내부 메모 (손님과 드라이버에게 보이지 않음)": "社内メモ(お客様とドライバーには表示されません)",
    "저장": "保存",
    "예약 삭제": "予約を削除",
    "손님에게 메시지": "お客様へのメッセージ",
    "예약 확정": "予約確定",
    "드라이버 안내": "ドライバー案内",
    "변경 기록": "変更履歴",
    "기록 보기": "履歴を表示",
    "{}의 PIN: ": "{} のPIN: ",
    "이 PIN은 지금만 표시됩니다. 아래 안내를 드라이버 본인에게만 보내세요.": "このPINは今だけ表示されます。下の案内は、ドライバー本人だけに送ってください。",
    "복사했습니다.": "コピーしました。",
    "설치 안내 복사 (영어·일본어·한국어)": "設定案内をコピー(英語・日本語・韓国語)",
    "드라이버 번호": "ドライバー番号",
    "전화 (+1로 시작)": "電話(+1から始まる番号)",
    "차량": "車両",
    "번호판": "ナンバープレート",
    "드라이버 추가": "ドライバーを追加",
    " (비활성)": " (停止中)",
    "전화와 차량 정보 없음": "電話と車両の情報なし",
    "정보 수정": "情報を編集",
    "{}의 PIN을 새로 만들까요? 기존 PIN과 로그인은 바로 끊깁니다.": "{} の新しいPINを作成しますか?今のPINとログインはすぐに使えなくなります。",
    "새 PIN": "新しいPIN",
    "{}의 접속을 막을까요?": "{} のログインを停止しますか?",
    "접속 막기": "ログインを停止",
    "다시 활성화": "停止を解除",
    "{} {} 드라이버를 삭제할까요?\n로그인, 전화, 차량 정보가 지워지며 되돌릴 수 없습니다.\n지난 예약에는 이름만 남습니다.": "ドライバー {} {} を削除しますか?\nログイン、電話、車両の情報が消去され、元に戻せません。\n過去の予約には名前だけが残ります。",
    "이코노미 편도": "エコノミー 片道",
    "이코노미 왕복 총액": "エコノミー 往復合計",
    "프리미엄 편도": "プレミアム 片道",
    "프리미엄 왕복 총액": "プレミアム 往復合計",
    "VIP 편도": "VIP 片道",
    "VIP 왕복 총액": "VIP 往復合計",
    "지역 선택": "エリアを選択",
    "전체 보기": "すべて表示",
    "지역을 고르면 그 지역의 모든 요금이 나옵니다. 바꾼 요금은 새 예약부터 바로 적용되고, 이미 받은 예약의 요금은 그대로입니다.": "エリアを選ぶと、そのエリアの料金がすべて表示されます。変更した料金は新しい予約からすぐに適用され、受付済みの予約の料金は変わりません。",
    "지역 1": "エリア1",
    "지역 2": "エリア2",
    "{} ↔ {} 저장했습니다. ": "{} ↔ {} を保存しました。 ",
    "정해야 할 요금 {}건 보기": "決めていない料金を表示({}件)",
    "정해야 할 요금 {}건": "決めていない料金({}件)",
    "예전 요금표에서 금액이 서로 맞지 않던 구간입니다. 맞는 금액을 누르면 저장됩니다.": "以前の料金表で金額が一致していなかった区間です。正しい金額を押すと保存されます。",
    "{} ↔ {} {} 요금을 ${}로 저장할까요?": "{} ↔ {} {} の料金を${}で保存しますか?",
    "다른 금액": "別の金額",
    "등록된 요금 {}개": "登録済みの料金:{}件",
    "등록된 요금이 없습니다. 지역 2를 골라 추가하세요.": "料金が登録されていません。エリア2を選んで追加してください。",
    "요금 없음": "料金なし",
    "바뀐 요금이 없습니다.": "変更された料金はありません。",
    "없음": "なし",
    "{} ↔ {}\n{}\n\n저장할까요?": "{} ↔ {}\n{}\n\n保存しますか?",
    "비워 두면 손님에게 \"요금 확인 후 안내\"로 표시됩니다.": "空欄にすると、お客様には「料金を確認してご連絡します」と表示されます。",
    "요금 저장": "料金を保存",
    "목록으로": "一覧に戻る",
    "새 예약 알림": "新しい予約の通知",
    "이 휴대폰으로 새 예약과 드라이버 응답 알림을 받습니다.": "このスマホで、新しい予約とドライバーの返答の通知を受け取ります。",
    "알림이 켜졌습니다.": "通知をオンにしました。",
    "알림이 차단되어 있습니다. 휴대폰 설정에서 허용해 주세요.": "通知がブロックされています。スマホの設定で許可してください。",
    "먼저 앱을 설치해야 합니다. iPhone: 공유 → 홈 화면에 추가 → 홈 화면에서 열기.": "先にアプリの追加が必要です。iPhone:共有 →「ホーム画面に追加」→ ホーム画面から開いてください。",
    "알림 켜기": "通知をオンにする",
    "소리 시험": "音をテスト",
    "앱이 열려 있으면 버튼을 누를 때까지 큰 소리가 납니다. 앱이 닫혀 있거나 화면이 꺼져 있으면 휴대폰의 일반 알림 소리로 울리니, 휴대폰 알림 음량을 크게 해 두세요.": "アプリを開いている間は、ボタンを押すまで大きな音が鳴ります。アプリを閉じているときや画面が消えているときは、スマホの通常の通知音で鳴るため、通知音量を大きくしておいてください。",
    "앱 주소": "アプリのリンク",
    "필요할 때 복사해서 보내세요.": "必要なときにコピーして送ってください。",
    "손님 예약": "お客様の予約",
    "드라이버 앱": "ドライバーアプリ",
    "관리자 앱": "管理者アプリ",
    "{} 주소를 복사했습니다.": "{}のリンクをコピーしました。",
    "주소를 길게 눌러 복사해 주세요.": "リンクを長押ししてコピーしてください。",
    "주소 복사": "リンクをコピー",
    "저장했습니다.": "保存しました。",
    "온라인 예약과 추가 요금": "オンライン予約と追加料金",
    "픽업 몇 시간 전에 마감": "お迎えの何時間前に締め切るか",
    "새벽처럼 온라인 예약을 받지 않는 시간대입니다.": "深夜など、オンライン予約を受け付けない時間帯です。",
    "마감 시작": "締め切り開始",
    "마감 끝": "締め切り終了",
    "추가 요금": "追加料金",
    "유아 카시트 1개 ($)": "乳児用シート1台($)",
    "부스터 1개 ($)": "ブースター1台($)",
    "심야 11시~새벽 4시 ($)": "深夜11時~午前4時($)",
    "비밀번호를 바꿨습니다. 다른 기기의 관리자 로그인은 끊겼습니다.": "パスワードを変更しました。他の端末の管理者ログインは解除されました。",
    "관리자 비밀번호 변경": "管理者パスワードの変更",
    "현재 비밀번호": "現在のパスワード",
    "변경": "変更",
    "새 예약이 들어왔습니다": "新しい予約が入りました",
    "소리 끄고 예약 보기": "音を止めて予約を見る",
    "소리 끄기": "音を止める",
    "화면을 누르면 소리가 납니다.": "画面をタップすると音が鳴ります。",
    "Kingdom 관리자": "Kingdom 管理者",
    "드라이버 ": "ドライバー",
    "배정 드라이버": "担当ドライバー",
    "드라이버  ": "ドライバー",
  };
  const tr = (x, ...v) => { const k = typeof x === 'string' ? x : x.join('{}'); if (L === 'ko' && typeof x === 'string') return x; const e = L === 'ko' ? k : (L === 'ja' ? JA : EN)[k]; if (e === undefined) console.error('untranslated', k); let i = 0; return (e === undefined ? k : e).replace(/\{\}/g, () => v[i++]); };
  const langs = () => h('div', { class: 'acts lg', role: 'group', 'aria-label': 'Language' }, [['ko', '한국어'], ['en', 'English'], ['ja', '日本語']].map(([k, l]) => h('button', { 'aria-pressed': String(L === k), lang: k, onclick: () => { store.set('kt_alang', k); location.reload(); } }, l)));
  document.documentElement.lang = L; document.title = tr('Kingdom 관리자');
  const t = T[L], app = $('app');
  const ST = { pending: tr('확인 대기'), confirmed: tr('확정'), accepted: tr('드라이버 수락'), on_the_way: tr('이동 중'), arrived: tr('도착'), picked_up: tr('탑승'), completed: tr('완료'), cancelled: tr('취소'), no_show: tr('노쇼') };
  const ACT = { created: tr('예약 접수'), updated: tr('수정함'), accept: tr('드라이버 수락'), decline: tr('드라이버 거절'), on_the_way: tr('출발'), arrived: tr('도착'), picked_up: tr('탑승'), completed: tr('완료'), no_show: tr('노쇼 신고'), delete: tr('삭제'), restore: tr('복원') };
  const KEYS = { status: tr('상태'), price_cents: tr('요금(센트)'), deposit_cents: tr('예약금(센트)'), deposit_paid: tr('예약금 결제'), paid: tr('결제 완료'), driver_id: tr('배정 드라이버'), pickup_date: tr('날짜'), pickup_time: tr('시간'), name: tr('이름'), phone: tr('전화'), from_text: tr('출발지'), to_text: tr('도착지'), airline: tr('항공사'), flight: tr('항공편'), notes: tr('요청'), office_notes: tr('내부 메모') };
  const AE = { login_required: tr('다시 로그인해 주세요.'), wrong_login: tr('비밀번호 또는 설정 코드가 맞지 않습니다.'), password_too_short: tr('비밀번호는 10자 이상이어야 합니다.'), already_set_up: tr('이미 설정이 끝났습니다. 로그인해 주세요.'), price_required: tr('요금을 먼저 입력해야 확정하거나 배정할 수 있습니다.'), invalid_price: tr('요금을 확인해 주세요.'), driver_required: tr('드라이버를 먼저 배정해 주세요.'), driver_not_found: tr('활성 상태인 드라이버를 선택해 주세요.'), changed_elsewhere: tr('다른 곳에서 먼저 수정되었습니다. 최신 내용을 다시 열어 확인해 주세요.'), driver_number_required: tr('드라이버 번호를 입력해 주세요.'), invalid_driver_number: tr('드라이버 번호는 영문, 숫자, 하이픈만 쓸 수 있습니다.'), driver_number_taken: tr('이미 있는 드라이버 번호입니다.'), driver_has_jobs: tr('이 드라이버에게 진행 중인 예약이 있습니다. 먼저 다른 드라이버에게 넘겨 주세요.'), too_many_attempts: tr('시도가 너무 많습니다. 15분 뒤에 다시 해 주세요.'), other: tr('문제가 생겨 저장되지 않았습니다. 다시 시도해 주세요.') };
  const err = e => AE[e.code] || ERR[L][e.code] || AE.other;
  const bad = e => h('div', { class: 'msg', role: 'alert' }, err(e));
  let meta, tab = 'list', from, to, filter = 'open', q = '', data, drivers = [], latest = null, stale = false;
  const zn = k => (meta.zones.find(z => z.key === k) || {})[L] || k;
  const fld = (label, el) => { el.id = el.id || 'x' + uuid().slice(0, 8); return h('div', {}, h('label', { for: el.id }, label), el); };

  function auth(needed) {
    const code = h('input', { autocomplete: 'off' }), pw = h('input', { type: 'password', autocomplete: needed ? 'new-password' : 'current-password' }), pw2 = h('input', { type: 'password', autocomplete: 'new-password' }), m = h('div');
    app.replaceChildren(h('header', { class: 'top' }, h('div', { class: 'wrap' }, logo(tr('관리자')), langs())), h('main', { class: 'wrap' }, h('h1', {}, needed ? tr('처음 설정') : tr('관리자 로그인')),
      h('form', { class: 'panel', onsubmit: async e => {
        e.preventDefault(); m.replaceChildren();
        if (needed && pw.value !== pw2.value) return m.replaceChildren(h('div', { class: 'msg', role: 'alert' }, tr('비밀번호 두 개가 서로 다릅니다.')));
        try { await api('POST', needed ? '/api/setup' : '/api/login', needed ? { setup_code: code.value.trim(), password: pw.value } : { role: 'admin', password: pw.value }); await start(); } catch (x) { m.replaceChildren(bad(x)); }
      } }, needed ? fld(tr('설정 코드'), code) : null, fld(needed ? tr('새 비밀번호 (10자 이상)') : tr('비밀번호'), pw), needed ? fld(tr('새 비밀번호 다시 입력'), pw2) : null, m, h('button', { class: 'primary big' }, needed ? tr('비밀번호 저장') : tr('로그인'))), h('footer', {}, appLinks('/admin'))));
  }
  async function load() {
    try {
      const [b, d] = await Promise.all([api('GET', filter === 'trash' ? `/api/admin/bookings?from=2020-01-01&to=2099-12-31&trash=1` : `/api/admin/bookings?from=${from}&to=${to}`), api('GET', '/api/admin/drivers')]);
      data = b; drivers = d.drivers; stale = false;
    } catch (e) { if (e.status === 401) { data = null; auth(false); throw e; } stale = true; }
  }
  const go = async (a, b) => { from = a; to = b; await load(); draw(); };
  function draw() {
    const main = h('main', { class: 'wrap wide' });
    app.replaceChildren(h('header', { class: 'top' }, h('div', { class: 'wrap wide' }, logo(tr('관리자')), langs(), h('button', { onclick: () => logout('admin') }, tr('로그아웃')))), main);
    main.append(h('div', { class: 'seg' }, [['list', tr('예약')], ['new', tr('예약 추가')], ['drivers', tr('드라이버 ')], ['fares', tr('요금')], ['set', tr('설정')]].map(([v, l]) => h('button', { 'aria-pressed': String(tab === v), onclick: async () => { tab = v; draw(); if (v === 'list') { await load(); draw(); } } }, l))));
    if (stale) main.append(h('div', { class: 'msg' }, tr('연결이 없습니다. 화면이 최신이 아닐 수 있습니다.')));
    ({ list, new: add, drivers: drv, fares, set }[tab])(main);
    main.append(h('footer', {}, appLinks('/admin')));
  }
  function list(main) {
    const today = meta.today, a = h('input', { type: 'date', value: from, onchange: e => e.target.value && go(e.target.value, e.target.value > to ? e.target.value : to) }), b = h('input', { type: 'date', value: to, onchange: e => e.target.value && go(e.target.value < from ? e.target.value : from, e.target.value) });
    const s = h('input', { type: 'search', value: q, placeholder: tr('이름, 전화, 예약 번호, 호텔'), oninput: e => { q = e.target.value; rows(); } }), box = h('div', { class: 'grid' }), sum = h('p', { class: 'mute' });
    main.append(h('div', { class: 'seg' }, [[tr('오늘'), today, today], [tr('내일'), addDays(today, 1), addDays(today, 1)], [tr('7일'), today, addDays(today, 6)], [tr('60일'), today, addDays(today, 59)]].map(([l, x, y]) => h('button', { 'aria-pressed': String(from === x && to === y), onclick: () => go(x, y) }, l))),
      h('div', { class: 'row' }, fld(tr('시작일'), a), fld(tr('종료일'), b)), h('div', { class: 'row' }, fld(tr('검색'), s), fld(tr('보기'), h('select', { onchange: async e => { const was = filter; filter = e.target.value; if (filter === 'trash' || was === 'trash') { await load(); draw(); } else rows(); } }, [['open', tr('진행 중')], ['pending', tr('확인 대기')], ['nodriver', tr('미배정')], ['all', tr('전체')], ['trash', tr('휴지통')]].map(([v, l]) => h('option', { value: v, selected: v === filter }, l))))));
    if (!data) return;
    if (filter === 'trash') main.append(h('div', { class: 'note' }, tr('삭제한 예약입니다. 복원하면 드라이버 없이 "확인 대기"로 돌아옵니다.')));
    else if (data.waiting_elsewhere) main.append(h('div', { class: 'msg' }, tr`이 기간 밖에 확인 대기 예약이 ${data.waiting_elsewhere}건 있습니다. `, h('button', { onclick: () => { filter = 'pending'; go(addDays(today, -30), addDays(today, 366)); } }, tr('모두 보기'))));
    if (data.truncated) main.append(h('div', { class: 'msg' }, tr('예약이 500건을 넘어 일부만 표시됩니다. 기간을 줄여 주세요.')));
    main.append(sum, box, h('div', { class: 'acts' }, h('a', { class: 'btn', href: `/api/admin/export.csv?from=${from}&to=${to}` }, tr('엑셀용 파일 받기 (CSV)'))));
    function rows() {
      const n = q.trim().toLowerCase(), done = ['completed', 'cancelled', 'no_show'];
      const r = data.bookings.filter(x => (filter === 'all' || filter === 'trash' || (filter === 'open' && !done.includes(x.status)) || (filter === 'pending' && x.status === 'pending') || (filter === 'nodriver' && !x.driver_id && !done.includes(x.status))) && (!n || [x.code, x.name, x.phone, x.from_text, x.to_text, x.driver_name, x.driver_number, x.flight].join(' ').toLowerCase().includes(n)));
      sum.textContent = tr`${r.length}건 표시 · 확인 대기 총 ${data.waiting}건`;
      box.replaceChildren(...(r.length ? r.map(card) : [h('p', { class: 'mute' }, tr('이 조건에 맞는 예약이 없습니다.'))]));
    }
    rows();
  }
  const price = b => b.price_reason === 'on_outbound' ? tr('가는 편에 포함') : b.price_cents === null ? tr('요금 입력 필요') : money(b.price_cents) + (b.paid ? tr(' · 결제 완료') : '');
  const src = b => b.source === 'driver' ? tr`드라이버 ${b.by_number} ${b.by_name}` : b.source === 'admin' ? tr('관리자') : tr('손님');
  function card(b) {
    return h('article', { class: 'panel' }, h('div', { class: 'head' }, h('div', { class: 'when' }, showDate(b.pickup_date, L), ' ', showTime(b.pickup_time, L)), h('span', { class: 'st ' + b.status }, ST[b.status])),
      h('div', { class: 'mute small' }, tr`${b.code} · ${t[b.tier]} · 접수: ${src(b)}`), h('p', {}, h('strong', {}, b.name), tr` · ${b.passengers}명 · 가방 ${b.bags}`), h('p', {}, b.from_text, ' → ', b.to_text),
      h('p', {}, h('span', { class: b.price_cents === null ? 'bad' : 'gold' }, price(b)), ' · ', b.driver_id ? `${b.driver_number} ${b.driver_name}` : h('span', { class: 'bad' }, tr('미배정'))), filter === 'trash' ? h('div', { class: 'acts' }, h('button', { class: 'primary', onclick: () => remove(b, 'restore', tr`${b.code} ${b.name} 예약을 복원할까요?`) }, tr('복원')), h('button', { class: 'danger', onclick: () => remove(b, 'erase', tr`${b.code} ${b.name} 예약을 영구 삭제할까요?\n손님 정보가 지워지며 되돌릴 수 없습니다.`) }, tr('영구 삭제'))) : h('div', { class: 'acts' }, h('button', { onclick: () => edit(b) }, tr('열기')), h('button', { class: 'danger', onclick: () => remove(b, 'delete', ask(b)) }, tr('삭제'))));
  }
  const ask = b => tr`${b.code} ${b.name}\n${showDate(b.pickup_date, L)} ${showTime(b.pickup_time, L)}\n\n이 예약을 삭제할까요?${b.trip === 'round_trip' ? tr('\n왕복이라 가는 편과 오는 편이 함께 삭제됩니다.') : ''}${b.driver_id ? tr('\n배정된 드라이버의 목록에서도 사라집니다.') : ''}\n손님에게는 자동으로 알리지 않습니다. 휴지통에서 복원할 수 있습니다.`;
  async function remove(b, op, q) {
    if (!confirm(q)) return false;
    try { await api('POST', `/api/admin/bookings/${b.id}/${op}`); } catch (e) { alert(err(e)); }
    await load(); draw(); return true;
  }
  const MSG = {
    en: { c: b => `Kingdom Transfer Honolulu: your booking ${b.code} is confirmed.`, d: b => `Kingdom Transfer Honolulu: your driver for booking ${b.code} is assigned.`, w: 'Pickup', f: 'From', t: 'To', p: 'Total fare (tax included)', n: 'Driver', v: 'Vehicle', ph: 'Driver phone', r: 'Please reply "confirmed". Office: ' },
    ko: { c: b => `Kingdom Transfer Honolulu: 예약 ${b.code}이(가) 확정되었습니다.`, d: b => `Kingdom Transfer Honolulu: 예약 ${b.code}의 드라이버가 배정되었습니다.`, w: '픽업', f: '출발', t: '도착', p: '총 요금(세금 포함)', n: '드라이버', v: '차량', ph: '드라이버 전화', r: '확인하셨으면 "confirmed"라고 답장해 주세요. 사무실: ' },
    ja: { c: b => `Kingdom Transfer Honolulu:ご予約 ${b.code} が確定しました。`, d: b => `Kingdom Transfer Honolulu:ご予約 ${b.code} の担当ドライバーが決まりました。`, w: 'お迎え', f: '出発', t: '到着', p: '合計料金(税込)', n: 'ドライバー', v: '車両', ph: 'ドライバー電話', r: '「confirmed」とご返信ください。事務所:' },
    zh: { c: b => `Kingdom Transfer Honolulu:您的预订 ${b.code} 已确认。`, d: b => `Kingdom Transfer Honolulu:预订 ${b.code} 的司机已安排。`, w: '接车', f: '上车', t: '下车', p: '总价(含税)', n: '司机', v: '车辆', ph: '司机电话', r: '请回复"confirmed"。办公室:' },
    es: { c: b => `Kingdom Transfer Honolulu: su reserva ${b.code} está confirmada.`, d: b => `Kingdom Transfer Honolulu: ya tiene conductor para la reserva ${b.code}.`, w: 'Recogida', f: 'Desde', t: 'Hasta', p: 'Tarifa total (impuestos incluidos)', n: 'Conductor', v: 'Vehículo', ph: 'Teléfono del conductor', r: 'Responda "confirmed". Oficina: ' },
  };
  function message(b, kind) {
    const m = MSG[b.lang] || MSG.en, out = [m[kind](b), `${m.w}: ${showDate(b.pickup_date, b.lang)} ${showTime(b.pickup_time, b.lang)}`, `${m.f}: ${b.from_text}`, `${m.t}: ${b.to_text}`];
    if (kind === 'c' && b.price_reason !== 'on_outbound') out.push(`${m.p}: ${money(b.price_cents)}`);
    if (kind === 'd') out.push(`${m.n}: ${b.driver_name}`, `${m.v}: ${[b.driver_vehicle, b.driver_plate].filter(Boolean).join(' / ') || '-'}`, `${m.ph}: ${b.driver_phone || '-'}`);
    out.push(m.r + OFFICE); return out.join('\n');
  }
  function edit(b) {
    const dlg = h('dialog', { 'aria-label': tr('예약 ') + b.code }), m = h('div'), v = {};
    const inp = (k, a) => v[k] = h('input', { value: b[k] ?? '', ...a });
    const p = h('input', { type: 'number', inputmode: 'decimal', min: 0, step: '0.01', value: b.price_cents === null ? '' : b.price_cents / 100 }), dep = h('input', { type: 'number', inputmode: 'decimal', min: 0, step: '0.01', value: b.deposit_cents / 100 });
    const dp = h('input', { type: 'checkbox', checked: !!b.deposit_paid }), pd = h('input', { type: 'checkbox', checked: !!b.paid });
    const list = drivers.filter(d => d.active || d.id === b.driver_id), ds = h('select', {}, h('option', { value: '' }, tr('미배정')), list.map(d => h('option', { value: d.id, selected: d.id === b.driver_id }, `${d.number} ${d.name}`)));
    const st = h('select', {}, Object.entries(ST).map(([k, l]) => h('option', { value: k, selected: k === b.status }, l)));
    const notes = h('textarea', { maxlength: 1000 }); notes.value = b.notes; const on = h('textarea', { maxlength: 1000 }); on.value = b.office_notes;
    const reopen = async () => { await load(); draw(); const n = data && data.bookings.find(x => x.id === b.id); dlg.close(); if (n) edit(n); };
    const save = async extra => {
      const o = { version: b.version, ...extra };
      if (!extra || extra.force) {
        for (const k in v) if (v[k].value !== (b[k] ?? '')) o[k] = v[k].value;
        const np = p.value === '' ? null : Number(p.value); if (np !== (b.price_cents === null ? null : b.price_cents / 100)) o.price = np;
        if (Number(dep.value) !== b.deposit_cents / 100) o.deposit = Number(dep.value);
        if (dp.checked !== !!b.deposit_paid) o.deposit_paid = dp.checked; if (pd.checked !== !!b.paid) o.paid = pd.checked;
        const nd = ds.value ? Number(ds.value) : null; if (nd !== b.driver_id) o.driver_id = nd;
        if (st.value !== b.status) o.status = st.value;
        if (notes.value !== b.notes) o.notes = notes.value; if (on.value !== b.office_notes) o.office_notes = on.value;
      }
      m.replaceChildren();
      try { await api('PATCH', '/api/admin/bookings/' + b.id, o); await reopen(); } catch (e) {
        if (e.code === 'driver_busy') m.replaceChildren(h('div', { class: 'msg', role: 'alert' }, h('p', {}, tr('이 드라이버는 90분 안에 다른 예약이 있습니다: '), e.data.conflicts.map(c => `${c.code} ${showTime(c.pickup_time, L)} ${c.name}`).join(', ')), h('button', { class: 'danger', onclick: () => save({ force: true }) }, tr('그래도 배정하기'))));
        else m.replaceChildren(bad(e)); m.scrollIntoView({ block: 'center' });
      }
    };
    const msgBox = h('div'); const showMsg = kind => {
      const x = message(b, kind), ta = h('textarea', { rows: 9, 'aria-label': tr('메시지 내용') }); ta.value = x; const e = () => encodeURIComponent(ta.value), info = h('p', { class: 'small', role: 'status' });
      const link = (l, u) => h('button', { onclick: () => { location.href = u(); } }, l);
      msgBox.replaceChildren(ta, h('div', { class: 'acts' }, link(tr('문자'), () => `sms:${b.phone}${/iPhone|iPad|Mac/.test(navigator.userAgent) ? '&' : '?'}body=${e()}`), link('WhatsApp', () => `https://wa.me/${b.phone.slice(1)}?text=${e()}`), b.email ? link(tr('이메일'), () => `mailto:${b.email}?subject=${encodeURIComponent('Kingdom Transfer Honolulu ' + b.code)}&body=${e()}`) : null, h('button', { onclick: async () => { try { await navigator.clipboard.writeText(ta.value); info.textContent = tr('복사했습니다. LINE이나 카카오톡에 붙여 넣으세요.'); } catch { ta.select(); info.textContent = tr('글을 길게 눌러 복사해 주세요.'); } } }, tr('복사 (LINE·카카오톡)'))), info);
    };
    const hist = h('div');
    dlg.append(h('div', { class: 'head' }, h('div', {}, h('div', { class: 'code' }, b.code), h('div', { class: 'mute small' }, tr`접수: ${src(b)} · ${t[b.tier]} · ${b.trip === 'round_trip' ? (b.parent ? tr('왕복 (오는 편)') : tr('왕복 (가는 편)')) : tr('편도')}`)), h('button', { onclick: () => dlg.close() }, tr('닫기'))),
      h('div', { class: 'acts' }, h('span', { class: 'st ' + b.status }, ST[b.status]), h('a', { class: 'btn', href: 'tel:' + b.phone }, tr('전화')), b.email ? h('span', { class: 'mute small' }, b.email) : null),
      h('p', {}, tr`${zn(b.from_zone)} → ${zn(b.to_zone)} · ${b.passengers}명 · 가방 ${b.bags} · 차량 ${b.vehicles}`, b.infant ? tr` · 유아 카시트 ${b.infant}` : '', b.booster ? tr` · 부스터 ${b.booster}` : ''),
      b.price_cents === null ? h('div', { class: 'note' }, { no_fare: tr('이 구간은 등록된 정액 요금이 없습니다.'), check_fare: tr('기존 요금표에서 장소 요금과 지역 요금이 서로 다릅니다.'), large_group: tr('차량당 5명 또는 가방 5개를 넘습니다.') }[b.price_reason] || tr('요금을 정해야 합니다.'), tr(' 요금을 입력해 주세요.')) : null,
      b.from_zone === 'airport' && b.tier === 'economy' && !b.deposit_cents ? h('div', { class: 'note small' }, tr('공항 픽업 이코노미입니다. 신규 손님이면 예약금 $10을 요청하세요.')) : null,
      h('div', { class: 'row' }, fld(tr('요금 ($)'), p), fld(tr('배정 드라이버'), ds)), fld(tr('상태'), st),
      h('label', { class: 'check' }, pd, tr('전체 결제 완료')), h('div', { class: 'row' }, fld(tr('예약금 ($)'), dep), h('label', { class: 'check' }, dp, tr('예약금 받음'))),
      h('details', {}, h('summary', {}, tr('예약 내용 수정')), h('div', { class: 'row' }, fld(tr('날짜'), inp('pickup_date', { type: 'date' })), fld(tr('시간'), inp('pickup_time', { type: 'time' }))), fld(tr('출발지'), inp('from_text')), fld(tr('도착지'), inp('to_text')), h('div', { class: 'row' }, fld(tr('이름'), inp('name')), fld(tr('전화 (+국가번호)'), inp('phone', { type: 'tel' }))), h('div', { class: 'row' }, fld(tr('항공사'), inp('airline')), fld(tr('항공편'), inp('flight'))), fld(tr('손님 요청'), notes), h('p', { class: 'mute small' }, tr('지역이 바뀌면 요금은 자동으로 바뀌지 않습니다. 요금도 함께 확인해 주세요.'))),
      fld(tr('내부 메모 (손님과 드라이버에게 보이지 않음)'), on), m, h('button', { class: 'primary big', onclick: () => save() }, tr('저장')), h('button', { class: 'danger', onclick: async () => { if (await remove(b, 'delete', ask(b))) dlg.close(); } }, tr('예약 삭제')),
      h('h2', {}, tr('손님에게 메시지')), h('div', { class: 'acts' }, h('button', { disabled: b.price_cents === null || b.status === 'pending', onclick: () => showMsg('c') }, tr('예약 확정')), h('button', { disabled: !b.driver_id, onclick: () => showMsg('d') }, tr('드라이버 안내'))), msgBox,
      h('h2', {}, tr('변경 기록')), h('button', { onclick: async e => { try { const r = await api('GET', `/api/admin/bookings/${b.id}/events`); e.target.hidden = true; hist.replaceChildren(h('ul', { class: 'plain small' }, r.events.map(x => h('li', {}, new Intl.DateTimeFormat(LOC[L], { dateStyle: 'short', timeStyle: 'short', timeZone: 'Pacific/Honolulu' }).format(x.at), ' · ', x.actor.replace('admin', tr('관리자')).replace('driver', tr('드라이버  ')).replace('customer', tr('손님')), ' · ', ACT[x.action] || x.action, x.detail ? h('div', { class: 'mute' }, x.detail.split(' | ').map(d => d.replace(/^\w+/, k => KEYS[k] || k)).join(', ')) : null)))); } catch (x) { hist.replaceChildren(bad(x)); } } }, tr('기록 보기')), hist);
    dlg.addEventListener('close', () => dlg.remove()); document.body.append(dlg); dlg.showModal();
  }
  function add(main) {
    main.append(h('div', { class: 'wrap' }, h('div', { class: 'panel' }, bookingForm({ meta, lang: L, role: 'admin', path: '/api/admin/bookings', onDone: async (r, d) => { tab = 'list'; filter = 'open'; from = d.pickup_date; to = d.pickup_date; await load(); latest = Math.max(latest, data.latest); store.set('kt_latest', String(latest)); draw(); const b = data.bookings.find(x => x.code === r.code); if (b) edit(b); } }))));
  }
  function pinBox(num, pin) {
    const url = location.origin + '/driver', msg = `Kingdom Driver app\n${url}\nDriver number: ${num}\nPIN: ${pin}\n\nEN: Open the link, sign in, then add it to your Home Screen.\niPhone: Share > Add to Home Screen. Android: menu > Add to Home screen / Install app.\n\nJA: リンクを開いてログインし、ホーム画面に追加してください。\niPhone:共有 >「ホーム画面に追加」。Android:メニュー >「ホーム画面に追加」または「アプリをインストール」。\n\nKO: 링크를 열어 로그인한 뒤 홈 화면에 추가하세요.\niPhone: 공유 > 홈 화면에 추가. Android: 메뉴 > 홈 화면에 추가 또는 앱 설치.`;
    const s = h('p', { class: 'small', role: 'status' });
    return h('div', { class: 'msg good' }, h('p', {}, tr`${num}의 PIN: `, h('span', { class: 'code' }, pin)), h('p', {}, tr('이 PIN은 지금만 표시됩니다. 아래 안내를 드라이버 본인에게만 보내세요.')), h('button', { class: 'primary', onclick: async () => { try { await navigator.clipboard.writeText(msg); s.textContent = tr('복사했습니다.'); } catch { s.replaceChildren(h('pre', {}, msg)); } } }, tr('설치 안내 복사 (영어·일본어·한국어)')), s);
  }
  function drvForm(d, done) {
    const v = {}, m = h('div'), F = [['number', tr('드라이버 번호'), { placeholder: 'CB-0071', autocapitalize: 'characters' }], ['name', tr('이름'), {}], ['phone', tr('전화 (+1로 시작)'), { type: 'tel', placeholder: '+18080000000' }], ['vehicle', tr('차량'), { placeholder: 'White Toyota Sienna' }], ['plate', tr('번호판'), {}]];
    return h('form', { onsubmit: async e => { e.preventDefault(); const o = {}; for (const k in v) o[k] = v[k].value; try { const r = await api(d ? 'PATCH' : 'POST', '/api/admin/drivers' + (d ? '/' + d.id : ''), o); await load(); done(r, o); } catch (x) { m.replaceChildren(bad(x)); } } }, F.map(([k, l, a]) => fld(l, v[k] = h('input', { ...a, value: d ? d[k] : '' }))), m, h('button', { class: 'primary big' }, d ? tr('저장') : tr('드라이버 추가')));
  }
  function drv(main) {
    const note = h('div'); main.append(note);
    main.append(h('details', { open: !drivers.length }, h('summary', {}, tr('드라이버 추가')), h('div', { class: 'panel' }, drvForm(null, (r, o) => { draw(); $('app').querySelector('main').children[0].after(pinBox(o.number.toUpperCase(), r.pin)); scrollTo(0, 0); }))));
    main.append(h('div', { class: 'grid' }, drivers.map(d => {
      const m = h('div');
      return h('article', { class: 'panel' }, h('h3', {}, `${d.number} ${d.name}`, d.active ? '' : tr(' (비활성)')), h('p', { class: 'mute' }, [d.phone, d.vehicle, d.plate].filter(Boolean).join(' · ') || tr('전화와 차량 정보 없음')), h('details', {}, h('summary', {}, tr('정보 수정')), drvForm(d, () => draw())),
        h('div', { class: 'acts' }, h('button', { onclick: async () => { if (!confirm(tr`${d.number}의 PIN을 새로 만들까요? 기존 PIN과 로그인은 바로 끊깁니다.`)) return; try { const r = await api('POST', `/api/admin/drivers/${d.id}/pin`); m.replaceChildren(pinBox(d.number, r.pin)); } catch (e) { m.replaceChildren(bad(e)); } } }, tr('새 PIN')), h('button', { class: d.active ? 'danger' : '', onclick: async () => { if (d.active && !confirm(tr`${d.number}의 접속을 막을까요?`)) return; try { await api('PATCH', '/api/admin/drivers/' + d.id, { active: !d.active }); await load(); draw(); } catch (e) { m.replaceChildren(bad(e)); } } }, d.active ? tr('접속 막기') : tr('다시 활성화')), h('button', { class: 'danger', onclick: async () => { if (!confirm(tr`${d.number} ${d.name} 드라이버를 삭제할까요?\n로그인, 전화, 차량 정보가 지워지며 되돌릴 수 없습니다.\n지난 예약에는 이름만 남습니다.`)) return; try { await api('POST', `/api/admin/drivers/${d.id}/delete`); await load(); draw(); } catch (e) { m.replaceChildren(bad(e)); } } }, tr('삭제'))), m);
    })));
  }
  const SV = [['economy_one_way', tr('이코노미 편도')], ['economy_round_trip', tr('이코노미 왕복 총액')], ['premium_one_way', tr('프리미엄 편도')], ['premium_round_trip', tr('프리미엄 왕복 총액')], ['vip_one_way', tr('VIP 편도')], ['vip_round_trip', tr('VIP 왕복 총액')]], svn = Object.fromEntries(SV);
  function fares(main) {
    const z = first => h('select', { onchange: () => { note.replaceChildren(); show(); } }, h('option', { value: '' }, first), meta.zones.map(x => h('option', { value: x.key }, L === 'en' ? x.en : `${x[L]} (${x.en})`)));
    const a = z(tr('지역 선택')), b = z(tr('전체 보기')), box = h('div'), todo = h('div'), note = h('div', { role: 'status' }), jump = h('button', { class: 'gold', hidden: true, onclick: () => todo.scrollIntoView() }); let all = [], review = [];
    a.value = 'airport';
    main.append(h('p', {}, tr('지역을 고르면 그 지역의 모든 요금이 나옵니다. 바꾼 요금은 새 예약부터 바로 적용되고, 이미 받은 예약의 요금은 그대로입니다.')), h('div', { class: 'row' }, fld(tr('지역 1'), a), fld(tr('지역 2'), b)), jump, note, box, todo);
    const reload = async () => { const r = await api('GET', '/api/admin/fares'); all = r.fares; review = r.review; show(); };
    const get = (x, y, s) => { const [p, q] = [x, y].sort(); return all.find(f => f.a === p && f.b === q && f.service === s); };
    const put = async (x, y, list) => {
      try {
        for (const [s, v] of list) await api('PUT', '/api/admin/fares', { a: x, b: y, service: s, price: v });
        await reload(); note.replaceChildren(h('div', { class: 'msg good' }, tr`${zn(x)} ↔ ${zn(y)} 저장했습니다. `, list.map(([s, v]) => `${svn[s]} ${v === null ? tr('요금 없음') : '$' + v}`).join(', ')));
      } catch (e) { await reload().catch(() => { }); note.replaceChildren(bad(e)); }
      note.scrollIntoView({ block: 'center' });
    };
    const pick = (x, y) => { a.value = x; b.value = y; note.replaceChildren(); show(); box.scrollIntoView({ block: 'start' }); };
    reload().catch(e => note.replaceChildren(bad(e)));
    function show() {
      const left = review.filter(([x, y, s]) => !get(x, y, s));
      jump.hidden = !left.length; jump.textContent = tr`정해야 할 요금 ${left.length}건 보기`;
      todo.replaceChildren(...(left.length ? [h('h2', {}, tr`정해야 할 요금 ${left.length}건`), h('p', { class: 'mute' }, tr('예전 요금표에서 금액이 서로 맞지 않던 구간입니다. 맞는 금액을 누르면 저장됩니다.')), h('div', { class: 'grid' }, left.map(([x, y, s, c]) => h('div', { class: 'panel' }, h('strong', {}, `${zn(x)} ↔ ${zn(y)}`), h('div', { class: 'mute small' }, svn[s]), h('div', { class: 'acts' }, c.map(v => h('button', { onclick: () => { if (confirm(tr`${zn(x)} ↔ ${zn(y)} ${svn[s]} 요금을 $${v}로 저장할까요?`)) put(x, y, [[s, v]]); } }, '$' + v)), h('button', { onclick: () => pick(x, y) }, tr('다른 금액'))))))] : []));
      if (!a.value) return box.replaceChildren(h('p', { class: 'mute' }, tr`등록된 요금 ${all.length}개`));
      if (!b.value) {
        const pairs = {}; for (const f of all) if (f.a === a.value || f.b === a.value) (pairs[f.a === a.value ? f.b : f.a] ||= []).push(f);
        const keys = meta.zones.map(x => x.key).filter(k => pairs[k]);
        return box.replaceChildren(...(keys.length ? keys.map(k => h('button', { class: 'fline', onclick: () => pick(a.value, k) }, h('span', {}, `${zn(a.value)} ↔ ${zn(k)}`, h('small', {}, SV.filter(([s]) => pairs[k].some(f => f.service === s)).map(([s, l]) => `${l} ${money(pairs[k].find(f => f.service === s).cents)}`).join(' · '))), h('span', { class: 'gold' }, tr('수정')))) : [h('p', { class: 'mute' }, tr('등록된 요금이 없습니다. 지역 2를 골라 추가하세요.'))]));
      }
      const x = a.value, y = b.value, inp = SV.map(([s, l]) => { const c = get(x, y, s); return [s, l, c ? c.cents / 100 : null, h('input', { type: 'number', inputmode: 'decimal', min: 1, step: '0.01', value: c ? c.cents / 100 : '', placeholder: tr('요금 없음') })]; });
      box.replaceChildren(h('form', { class: 'panel', onsubmit: e => {
        e.preventDefault(); const ch = inp.map(([s, l, o, i]) => [s, i.value === '' ? null : Number(i.value), o, l]).filter(c => c[1] !== c[2]);
        if (!ch.length) return note.replaceChildren(h('div', { class: 'note' }, tr('바뀐 요금이 없습니다.')));
        const w = v => v === null ? tr('없음') : '$' + v;
        if (confirm(tr`${zn(x)} ↔ ${zn(y)}\n${ch.map(c => `${c[3]}: ${w(c[2])} → ${w(c[1])}`).join('\n')}\n\n저장할까요?`)) put(x, y, ch.map(c => [c[0], c[1]]));
      } }, h('h3', {}, `${zn(x)} ↔ ${zn(y)}`), h('div', { class: 'row' }, inp.map(([, l, , i]) => fld(`${l} ($)`, i))), h('p', { class: 'mute small' }, tr('비워 두면 손님에게 "요금 확인 후 안내"로 표시됩니다.')), h('button', { class: 'primary big' }, tr('요금 저장'))), h('button', { onclick: () => { b.value = ''; note.replaceChildren(); show(); } }, tr('목록으로')));
    }
  }
  function set(main) {
    const s = meta.settings, lh = h('input', { type: 'number', min: 0, max: 72, value: s.lead_hours }), bf = h('input', { type: 'time', value: s.block_from }), bt = h('input', { type: 'time', value: s.block_to }), m = h('div'), c = h('input', { type: 'password', autocomplete: 'current-password' }), n = h('input', { type: 'password', autocomplete: 'new-password' }), m2 = h('div'), fee = k => h('input', { type: 'number', inputmode: 'decimal', min: 0, step: '0.01', value: s[k + '_cents'] / 100 }), fi = fee('infant'), fb = fee('booster'), fl = fee('late'), lm = h('p', { class: 'small', role: 'status' }), pm = h('p', { role: 'status' });
    main.append(h('div', { class: 'wrap' }, h('div', { class: 'panel' }, h('h3', {}, tr('새 예약 알림')), h('p', { class: 'mute' }, tr('이 휴대폰으로 새 예약과 드라이버 응답 알림을 받습니다.')), h('button', { onclick: async () => { try { pm.textContent = { on: tr('알림이 켜졌습니다.'), denied: tr('알림이 차단되어 있습니다. 휴대폰 설정에서 허용해 주세요.'), unsupported: tr('먼저 앱을 설치해야 합니다. iPhone: 공유 → 홈 화면에 추가 → 홈 화면에서 열기.') }[await enablePush('admin')]; } catch (e) { pm.textContent = err(e); } } }, tr('알림 켜기')), ' ', h('button', { onclick: () => ring() }, tr('소리 시험')), pm, h('p', { class: 'mute small' }, tr('앱이 열려 있으면 버튼을 누를 때까지 큰 소리가 납니다. 앱이 닫혀 있거나 화면이 꺼져 있으면 휴대폰의 일반 알림 소리로 울리니, 휴대폰 알림 음량을 크게 해 두세요.'))),
      h('div', { class: 'panel' }, h('h3', {}, tr('앱 주소')), h('p', { class: 'mute' }, tr('필요할 때 복사해서 보내세요.')), [[tr('손님 예약'), '/'], [tr('드라이버 앱'), '/driver'], [tr('관리자 앱'), '/admin']].map(([l, u]) => h('div', { class: 'note' }, h('strong', {}, l), h('div', { class: 'small url' }, location.origin + u), h('div', { class: 'acts' }, h('a', { class: 'btn', href: u }, tr('열기')), h('button', { onclick: async () => { try { await navigator.clipboard.writeText(location.origin + u); lm.textContent = tr`${l} 주소를 복사했습니다.`; } catch { lm.textContent = tr('주소를 길게 눌러 복사해 주세요.'); } } }, tr('주소 복사'))))), lm),
      h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); try { await api('PUT', '/api/admin/settings', { lead_hours: Number(lh.value), block_from: bf.value, block_to: bt.value, infant: Number(fi.value), booster: Number(fb.value), late: Number(fl.value) }); meta = await api('GET', '/api/meta'); m.replaceChildren(h('div', { class: 'msg good', role: 'status' }, tr('저장했습니다.'))); } catch (x) { m.replaceChildren(bad(x)); } } }, h('h3', {}, tr('온라인 예약과 추가 요금')), fld(tr('픽업 몇 시간 전에 마감'), lh), h('p', { class: 'mute' }, tr('새벽처럼 온라인 예약을 받지 않는 시간대입니다.')), h('div', { class: 'row' }, fld(tr('마감 시작'), bf), fld(tr('마감 끝'), bt)), h('h3', { class: 'gap' }, tr('추가 요금')), h('div', { class: 'row' }, fld(tr('유아 카시트 1개 ($)'), fi), fld(tr('부스터 1개 ($)'), fb)), fld(tr('심야 11시~새벽 4시 ($)'), fl), m, h('button', { class: 'primary big' }, tr('저장'))),
      h('form', { class: 'panel', onsubmit: async e => { e.preventDefault(); try { await api('POST', '/api/admin/password', { current: c.value, password: n.value }); c.value = n.value = ''; m2.replaceChildren(h('div', { class: 'msg good', role: 'status' }, tr('비밀번호를 바꿨습니다. 다른 기기의 관리자 로그인은 끊겼습니다.'))); } catch (x) { m2.replaceChildren(bad(x)); } } }, h('h3', {}, tr('관리자 비밀번호 변경')), fld(tr('현재 비밀번호'), c), fld(tr('새 비밀번호 (10자 이상)'), n), m2, h('button', { class: 'big' }, tr('변경')))));
  }
  const ring = (then) => alarm.ring(tr('새 예약이 들어왔습니다'), then ? tr('소리 끄고 예약 보기') : tr('소리 끄기'), tr('화면을 누르면 소리가 납니다.'), then);
  function check() {
    // Never take the office away from an open booking, a half-filled form or a PIN that is shown only once.
    const busy = document.querySelector('dialog[open]:not(.ring), .msg.good .code') || tab === 'new';
    if (data.latest > latest) ring(busy ? null : () => { tab = 'list'; filter = 'pending'; go(addDays(meta.today, -30), addDays(meta.today, 366)); });
    latest = Math.max(latest, data.latest); store.set('kt_latest', String(latest));
  }
  const tick = async () => {
    if (!data || document.hidden) return; const old = JSON.stringify([data, stale]);
    try { await load(); } catch { return; }
    if (!stale) check();
    document.title = (data.waiting ? `(${data.waiting}) ` : '') + tr('Kingdom 관리자');
    if (tab === 'list' && !document.querySelector('dialog') && !['INPUT', 'SELECT'].includes(document.activeElement.tagName) && old !== JSON.stringify([data, stale])) draw();
  };
  if (navigator.serviceWorker) navigator.serviceWorker.addEventListener('message', tick);
  setInterval(tick, 15000); document.addEventListener('visibilitychange', tick);
  async function start() { meta = await api('GET', '/api/meta'); from = from || meta.today; to = to || addDays(meta.today, 6); await load(); if (!data) throw { code: 'offline' }; draw(); const seen = store.get('kt_latest'); latest = seen === null ? data.latest : Number(seen); check(); }
  try { const s = await api('GET', '/api/setup'); if (s.needed) auth(true); else { try { await start(); } catch (e) { if (e.status !== 401) throw e; } } } catch (e) { app.replaceChildren(h('main', { class: 'wrap' }, bad(e))); }
})();
