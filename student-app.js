/* ══════ SPLIT_V1403 學生端的程式從 student.html 搬出來 ══════
   Quinn：「為什麼學生帳號進去課程，跑得特別慢？」
   量出來的原因：student.html 有 639 KB，其中 541 KB 是「直接寫在 HTML 裡的
   一整塊 <script>」。寫在 HTML 裡的程式，瀏覽器每次打開都要重新編譯一次，
   沒辦法快取編譯結果；拆成獨立的 .js 檔才有（V8 的 code cache）。
   教師後台在 V1376 就是這樣拆出去的，學生端一直沒拆。
   實測（同一個瀏覽器、有快取、模擬每次再進去）：
     手機等級 CPU×4　DOM 好了 606ms → 486ms
     更慢的手機 CPU×6　DOM 好了 721ms → 523ms（快 27%）

   ⚠ 改這個檔案的時候，student.html 裡的 student-app.js?v=NNNN 一定要跟著改，
     不然瀏覽器會繼續用快取裡的舊版（跟 vi.js、teacher-app.js 同一個坑）。

   原本是兩塊 <script>：主程式，加上最後面那段「📲 加到主畫面」的提示。
   兩塊照原順序接在一起搬過來。第二塊自己是一個 IIFE（afterLogin 也定義在它裡面），
   所以不會跟主程式互相干擾；但如果只搬第一塊、第二塊留在 HTML 裡，
   第二塊（一般 script）會比 defer 的這支「早」執行，順序就反了，所以兩塊要一起搬。 */

/* NUMWHEEL_V1327 跟教師後台同一個毛病：游標停在數字框上滾輪會把數值加減 1，
   而且畫面上看不出來。滾輪一來就讓它失焦。 */
document.addEventListener('wheel',function(e){
  try{var t=e.target;
    if(t&&t.tagName==='INPUT'&&String(t.type).toLowerCase()==='number'&&t===document.activeElement)t.blur();
  }catch(err){}
},{passive:true,capture:true});

/* ============ i18n ============ */
const I18N={
 zh:{sub:'學習者平台',login:'登入',register:'新建帳號',reset:'忘記密碼',account:'學習者帳號',password:'密碼',show:'顯示',name:'姓名',email:'Email（選填）',nat:'國籍（選填）',doLogin:'登入 →',doReg:'建立帳號 →',doReset:'送出重設申請 →',backLogin:'← 返回登入',regHint:'建立後，老師會為你安排課程內容。',resetHint:'送出後，老師會在後台看到你的申請並協助重設密碼。',needLogin:'本平台需以帳號登入，老師才能掌握每位學習者的學習情形。',errFill:'請完整填寫',errLogin:'帳號或密碼不正確',errDup:'此帳號已被使用，請換一個',errNoUser:'找不到此帳號',regOk:'註冊成功，已為你登入',resetOk:'已送出申請，請聯絡老師協助重設',hello:'你好',logout:'登出',settings:'顯示設定',profile:'個人資料',pfName:'姓名',pfEmail:'登入信箱',pfClass:'我的團班',pfNoClass:'尚未分班',pfNameHint:'如需修改姓名請聯絡老師',pfPwTitle:'更新密碼',pfCurPw:'目前密碼',pfNewPw:'新密碼（至少6碼）',pfNewPw2:'再輸入一次新密碼',pfSave:'更新密碼',pfPwOk:'密碼已更新 ✓',pfPwFill:'請完整填寫',pfPwShort:'新密碼至少 6 碼',pfPwMismatch:'兩次新密碼不一致',pfPwWrong:'目前密碼不正確',dlgText:'對話',shortText:'短文',noteEdited:'上次編輯',noteEmpty:'筆記是空的，沒有內容可下載',dark:'深色模式',fontsize:'字級',fsS:'標準',fsL:'大',fsX:'特大',navWork:'我的作業',navContent:'上課內容',navCards:'生詞卡',navGrades:'我的成績',navWrong:'錯題本',noWork:'目前沒有作業',noWorkSub:'老師發佈練習後會出現在這裡。',noContent:'還沒有上課內容',noContentSub:'老師上傳課文後會出現在這裡。',noCards:'還沒有生詞',noCardsSub:'老師加入生詞後會出現在這裡。',noGrades:'還沒有成績',noGradesSub:'完成作業後這裡會顯示分數。',noWrong:'太好了，目前沒有錯題！',noWrongSub:'答錯的題目會自動收進這裡，方便複習。',start:'開始',due:'截止',score:'分數',q:'題',back:'← 返回',text:'短文',audio:'對話朗讀',vocab:'生詞',keys:'語法 / 重點',practice:'練習題',submit:'交卷，看分數',retry:'↻ 再做一次',finishBack:'完成，返回',correct:'答對了！',wrong:'答錯了',ans:'正解',great:'太棒了！',done:'完成練習',acc:'答對',flip:'點卡片翻面',prev:'← 上一張',next:'下一張 →',card:'張',noLessonQ:'這一課還沒有練習題',noLessonQSub:'可以先看課文，老師很快會加上練習。',wrongTitle:'錯題複習',wrongRetry:'開始複習錯題',toReview:'待複習',sel:'— 請選擇 —',inputAns:'輸入答案',orderHint:'點下方詞語排成句子…',blank:'（空白）',sDone:'已完成',sDoing:'作答中',sTodo:'未開始',myNote:'我的備註（選填）',nat0:'—',natTW:'臺灣',natCN:'中國大陸',natHK:'香港',natVN:'越南',natJP:'日本',natKR:'韓國',natUS:'美國',natOther:'其他'},
 cn:{sub:'学习者平台',login:'登入',register:'新建账号',reset:'忘记密码',account:'学习者账号',password:'密码',show:'显示',name:'姓名',email:'Email（选填）',nat:'国籍（选填）',doLogin:'登入 →',doReg:'创建账号 →',doReset:'送出重设申请 →',backLogin:'← 返回登入',regHint:'创建后，老师会为你安排课程内容。',resetHint:'送出后，老师会在后台看到你的申请并协助重设密码。',needLogin:'本平台需以账号登入，老师才能掌握每位学习者的学习情形。',errFill:'请完整填写',errLogin:'账号或密码不正确',errDup:'此账号已被使用，请换一个',errNoUser:'找不到此账号',regOk:'注册成功，已为你登入',resetOk:'已送出申请，请联系老师协助重设',hello:'你好',logout:'登出',settings:'显示设置',dark:'深色模式',fontsize:'字级',fsS:'标准',fsL:'大',fsX:'特大',navWork:'我的作业',navContent:'上课内容',navCards:'生词卡',navGrades:'我的成绩',navWrong:'错题本',noWork:'目前没有作业',noWorkSub:'老师發佈练习后会出现在这里。',noContent:'还没有上课内容',noContentSub:'老师上传课文后会出现在这里。',noCards:'还没有生词',noCardsSub:'老师加入生词后会出现在这里。',noGrades:'还没有成绩',noGradesSub:'完成作业后这里会显示分数。',noWrong:'太好了，目前没有错题！',noWrongSub:'答错的题目会自动收进这里，方便复习。',start:'开始',due:'截止',score:'分数',q:'题',back:'← 返回',text:'短文',audio:'对话朗读',vocab:'生词',keys:'语法 / 重点',practice:'练习题',submit:'交卷，看分数',retry:'↻ 再做一次',finishBack:'完成，返回',correct:'答对了！',wrong:'答错了',ans:'正解',great:'太棒了！',done:'完成练习',acc:'答对',flip:'点卡片翻面',prev:'← 上一张',next:'下一张 →',card:'张',noLessonQ:'这一课还没有练习题',noLessonQSub:'可以先看课文，老师很快会加上练习。',wrongTitle:'错题复习',wrongRetry:'开始复习错题',toReview:'待复习',sel:'— 请选择 —',inputAns:'输入答案',orderHint:'点下方词语排成句子…',blank:'（空白）',sDone:'已完成',sDoing:'作答中',sTodo:'未开始',myNote:'我的备注（选填）',nat0:'—',natTW:'台湾',natCN:'中国大陆',natHK:'香港',natVN:'越南',natJP:'日本',natKR:'韩国',natUS:'美国',natOther:'其他'},
 en:{sub:'Learner platform',login:'Log in',register:'Sign up',reset:'Forgot password',account:'Username',password:'Password',show:'Show',name:'Name',email:'Email (optional)',nat:'Nationality (optional)',doLogin:'Log in →',doReg:'Create account →',doReset:'Send reset request →',backLogin:'← Back to log in',regHint:'After signing up, your teacher will assign your lessons.',resetHint:'Your teacher will see the request and help reset your password.',needLogin:'Log in so your teacher can track your progress.',errFill:'Please fill in all fields',errLogin:'Wrong username or password',errDup:'Username already taken',errNoUser:'Account not found',regOk:'Signed up — you are logged in',resetOk:'Request sent — please contact your teacher',hello:'Hi',logout:'Log out',settings:'Display',profile:'Profile',pfName:'Name',pfEmail:'Login email',pfClass:'My class',pfNoClass:'Not assigned yet',pfNameHint:'To change your name, contact your teacher',pfPwTitle:'Change password',pfCurPw:'Current password',pfNewPw:'New password (min 6)',pfNewPw2:'Confirm new password',pfSave:'Update password',pfPwOk:'Password updated ✓',pfPwFill:'Please fill in all fields',pfPwShort:'New password must be at least 6 characters',pfPwMismatch:'New passwords do not match',pfPwWrong:'Current password is incorrect',dlgText:'Dialogue',shortText:'Reading',noteEdited:'Last edited',noteEmpty:'Notes are empty',dark:'Dark mode',fontsize:'Text size',fsS:'Standard',fsL:'Large',fsX:'X-Large',navWork:'My homework',navContent:'Lessons',navCards:'Flashcards',navGrades:'My scores',navWrong:'Mistakes',noWork:'No homework yet',noWorkSub:'Assigned practice will appear here.',noContent:'No lessons yet',noContentSub:'Reading content will appear here.',noCards:'No vocabulary yet',noCardsSub:'Vocabulary will appear here.',noGrades:'No scores yet',noGradesSub:'Scores show after you finish homework.',noWrong:'Great — no mistakes!',noWrongSub:'Wrong answers are collected here for review.',start:'Start',due:'Due',score:'Score',q:'Q',back:'← Back',text:'Text',audio:'Listen',vocab:'Vocabulary',keys:'Grammar / Notes',practice:'Exercises',submit:'Submit & see score',retry:'↻ Try again',finishBack:'Done, go back',correct:'Correct!',wrong:'Incorrect',ans:'Answer',great:'Great!',done:'Finished',acc:'correct',flip:'Tap card to flip',prev:'← Prev',next:'Next →',card:'',noLessonQ:'No exercises in this lesson yet',noLessonQSub:'Read the text first.',wrongTitle:'Mistake review',wrongRetry:'Review mistakes',toReview:'to review',sel:'— Select —',inputAns:'Type your answer',orderHint:'Tap the words to form a sentence…',blank:'(blank)',sDone:'Done',sDoing:'In progress',sTodo:'Not started',myNote:'My note (optional)',nat0:'—',natTW:'Taiwan',natCN:'China',natHK:'Hong Kong',natVN:'Vietnam',natJP:'Japan',natKR:'Korea',natUS:'USA',natOther:'Other'},
 vi:{sub:'Nền tảng học viên',login:'Đăng nhập',register:'Tạo tài khoản',reset:'Quên mật khẩu',account:'Tên đăng nhập',password:'Mật khẩu',show:'Hiện',name:'Họ tên',email:'Email (tuỳ chọn)',nat:'Quốc tịch (tuỳ chọn)',doLogin:'Đăng nhập →',doReg:'Tạo tài khoản →',doReset:'Gửi yêu cầu đặt lại →',backLogin:'← Quay lại đăng nhập',regHint:'Sau khi tạo, giáo viên sẽ sắp xếp nội dung học cho bạn.',resetHint:'Sau khi gửi, giáo viên sẽ thấy yêu cầu và giúp đặt lại mật khẩu.',needLogin:'Cần đăng nhập để giáo viên theo dõi việc học của bạn.',errFill:'Vui lòng điền đầy đủ',errLogin:'Sai tên đăng nhập hoặc mật khẩu',errDup:'Tên đăng nhập đã tồn tại',errNoUser:'Không tìm thấy tài khoản',regOk:'Đăng ký thành công',resetOk:'Đã gửi yêu cầu, vui lòng liên hệ giáo viên',hello:'Xin chào',logout:'Đăng xuất',settings:'Hiển thị',profile:'Hồ sơ',pfName:'Tên',pfEmail:'Email đăng nhập',pfClass:'Lớp của tôi',pfNoClass:'Chưa xếp lớp',pfNameHint:'Để đổi tên, hãy liên hệ giáo viên',pfPwTitle:'Đổi mật khẩu',pfCurPw:'Mật khẩu hiện tại',pfNewPw:'Mật khẩu mới (tối thiểu 6)',pfNewPw2:'Nhập lại mật khẩu mới',pfSave:'Cập nhật mật khẩu',pfPwOk:'Đã cập nhật mật khẩu ✓',pfPwFill:'Vui lòng điền đầy đủ',pfPwShort:'Mật khẩu mới tối thiểu 6 ký tự',pfPwMismatch:'Mật khẩu mới không khớp',pfPwWrong:'Mật khẩu hiện tại không đúng',dlgText:'Hội thoại',shortText:'Bài đọc',noteEdited:'Sửa lần cuối',noteEmpty:'Ghi chú trống',dark:'Chế độ tối',fontsize:'Cỡ chữ',fsS:'Vừa',fsL:'Lớn',fsX:'Rất lớn',navWork:'Bài của tôi',navContent:'Nội dung học',navCards:'Thẻ từ',navGrades:'Điểm của tôi',navWrong:'Câu sai',noWork:'Chưa có bài tập',noWorkSub:'Bài tập được giao sẽ hiện ở đây.',noContent:'Chưa có nội dung',noContentSub:'Bài đọc sẽ hiện ở đây.',noCards:'Chưa có từ vựng',noCardsSub:'Từ vựng sẽ hiện ở đây.',noGrades:'Chưa có điểm',noGradesSub:'Điểm hiện sau khi làm bài.',noWrong:'Tuyệt vời, không có câu sai!',noWrongSub:'Câu trả lời sai sẽ được lưu ở đây.',start:'Bắt đầu',due:'Hạn',score:'Điểm',q:'câu',back:'← Quay lại',text:'Bài khoá',audio:'Nghe bài khoá',vocab:'Từ vựng',keys:'Ngữ pháp / Trọng điểm',practice:'Bài luyện',submit:'Nộp bài, xem điểm',retry:'↻ Làm lại',finishBack:'Xong, quay lại',correct:'Đúng rồi!',wrong:'Sai rồi',ans:'Đáp án',great:'Tuyệt vời!',done:'Hoàn thành',acc:'đúng',flip:'Chạm để lật thẻ',prev:'← Trước',next:'Sau →',card:'thẻ',noLessonQ:'Bài này chưa có câu hỏi',noLessonQSub:'Hãy đọc bài khoá trước.',wrongTitle:'Ôn câu sai',wrongRetry:'Bắt đầu ôn câu sai',toReview:'cần ôn',sel:'— Chọn —',inputAns:'Nhập đáp án',orderHint:'Chạm các từ để xếp thành câu…',blank:'(trống)',sDone:'Hoàn thành',sDoing:'Đang làm',sTodo:'Chưa làm',myNote:'Ghi chú của tôi (tuỳ chọn)',nat0:'—',natTW:'Đài Loan',natCN:'Trung Quốc',natHK:'Hồng Kông',natVN:'Việt Nam',natJP:'Nhật Bản',natKR:'Hàn Quốc',natUS:'Hoa Kỳ',natOther:'Khác'}
};
Object.assign(I18N.zh,{loginEmail:'Email',notApproved:'此帳號尚未開通，請聯絡老師為你建立帳號。',resetSent:'重設密碼信已寄出，請查收 Email 收件匣。',annTitle:'標音',annOff:'關',annPy:'拼音',annZh:'注音',vqBtn:'🎯 生詞測驗',vmBtn:'🔗 配對遊戲',vqTitle:'生詞小測驗',vmTitle:'生詞配對',examples:'例句',streak:'🔥 連續',day:'天',today:'今天',tiUnit:'題',goalMet:'今日達標 ✓',review:'複習',revBtn:'📅 複習',revDone:'今天沒有要複習的字 🎉',revFinish:'複習完成！',dontKnow:'不認得',know:'認得',tapFlip:'點卡片看答案'});
Object.assign(I18N.en,{loginEmail:'Email',notApproved:'This account is not set up yet — please ask your teacher to create it.',resetSent:'Password reset email sent — please check your inbox.',annTitle:'Phonetics',annOff:'Off',annPy:'Pinyin',annZh:'Zhuyin',vqBtn:'🎯 Vocab quiz',vmBtn:'🔗 Matching',vqTitle:'Vocabulary quiz',vmTitle:'Vocabulary matching',examples:'Examples',streak:'🔥 Streak',day:'d',today:'Today',tiUnit:'',goalMet:'Goal met ✓',review:'Review',revBtn:'📅 Review',revDone:'Nothing to review today 🎉',revFinish:'Review done!',dontKnow:"Don't know",know:'Know it',tapFlip:'Tap card for answer'});
Object.assign(I18N.vi,{loginEmail:'Email',notApproved:'Tài khoản chưa được kích hoạt — vui lòng nhờ giáo viên tạo.',resetSent:'Đã gửi email đặt lại mật khẩu — vui lòng kiểm tra hộp thư.',annTitle:'Phiên âm',annOff:'Tắt',annPy:'Pinyin',annZh:'Chú âm',vqBtn:'🎯 Trắc nghiệm từ',vmBtn:'🔗 Ghép từ',vqTitle:'Trắc nghiệm từ vựng',vmTitle:'Ghép từ vựng',examples:'Câu ví dụ',streak:'🔥 Chuỗi',day:'ngày',today:'Hôm nay',tiUnit:'câu',goalMet:'Đạt mục tiêu ✓',review:'Ôn tập',revBtn:'📅 Ôn tập',revDone:'Hôm nay không có từ cần ôn 🎉',revFinish:'Ôn xong!',dontKnow:'Chưa thuộc',know:'Đã thuộc',tapFlip:'Chạm thẻ để xem đáp án'});
Object.assign(I18N.zh,{shadow:'🎤 跟讀',shadowMine:'▶ 我的',dictBtn:'✏️ 聽寫',dictTitle:'聽寫練習',dictType:'打出你聽到的字…',dictCheck:'送出',dictNext:'下一個 →',dictReplay:'🔊 重聽',dictFinish:'聽寫完成！',meaning:'意思'});
Object.assign(I18N.en,{shadow:'🎤 Shadow',shadowMine:'▶ Mine',dictBtn:'✏️ Dictation',dictTitle:'Dictation',dictType:'Type what you hear…',dictCheck:'Check',dictNext:'Next →',dictReplay:'🔊 Replay',dictFinish:'Dictation done!',meaning:'Meaning'});
Object.assign(I18N.vi,{shadow:'🎤 Nhại',shadowMine:'▶ Của tôi',dictBtn:'✏️ Chính tả',dictTitle:'Luyện chính tả',dictType:'Gõ chữ bạn nghe được…',dictCheck:'Kiểm tra',dictNext:'Tiếp →',dictReplay:'🔊 Nghe lại',dictFinish:'Xong chính tả!',meaning:'Nghĩa'});
Object.assign(I18N.zh,{sentBtn:'✍️ 造句',sentTitle:'生詞造句',sentHint:'用每個生詞造一個句子，寫完送出給老師批改',sentPh:'用這個詞造一個句子…',sentSubmit:'送出給老師',sentResubmit:'重新送出',sentSubmitted:'已送出，等待老師批改',sentReviewed:'老師已批改 ✓',sentFb:'老師建議',sentOverall:'老師整體評語',sentWait:'尚未批改',sentPickLesson:'請先在上方選一課再造句',sentEmpty:'這一課沒有生詞',sentSaved:'✓ 已送出給老師',sentSaving:'送出中…'});
Object.assign(I18N.en,{sentBtn:'✍️ Make sentences',sentTitle:'Vocabulary sentences',sentHint:'Write one sentence for each word, then submit to your teacher',sentPh:'Write a sentence with this word…',sentSubmit:'Submit to teacher',sentResubmit:'Resubmit',sentSubmitted:'Submitted, waiting for teacher',sentReviewed:'Teacher reviewed ✓',sentFb:'Teacher note',sentOverall:'Overall comment',sentWait:'Not reviewed yet',sentPickLesson:'Please pick a lesson above first',sentEmpty:'No vocabulary in this lesson',sentSaved:'✓ Submitted',sentSaving:'Submitting…'});
Object.assign(I18N.vi,{sentBtn:'✍️ Đặt câu',sentTitle:'Đặt câu với từ vựng',sentHint:'Đặt một câu cho mỗi từ, rồi gửi cho giáo viên',sentPh:'Đặt một câu với từ này…',sentSubmit:'Gửi cho giáo viên',sentResubmit:'Gửi lại',sentSubmitted:'Đã gửi, chờ giáo viên',sentReviewed:'Giáo viên đã chấm ✓',sentFb:'Nhận xét',sentOverall:'Nhận xét chung',sentWait:'Chưa chấm',sentPickLesson:'Hãy chọn một bài ở trên trước',sentEmpty:'Bài này chưa có từ vựng',sentSaved:'✓ Đã gửi',sentSaving:'Đang gửi…'});
Object.assign(I18N.zh,{quizSec:'📝 隨堂小考',quizDefTitle:'隨堂聽寫小考',quizNotTaken:'未考',quizDone:'已完成',quizSaved:'分數已記錄給老師 ✓',quizWordUnit:'字',quizWriteHint:'寫出正確的中文字…',hwClear:'清除重寫',hwHint:'用手指或觸控筆直接寫在格子裡；寫完按下面的按鈕送出。',hwEmpty:'還沒有寫任何東西喔',hwSaving:'儲存中…',qzPendOne:'已送出，等老師批改',qzPendN:'題等老師批改',qzTeacherAudio:'老師的錄音',qmAudio:'聽老師的錄音寫下來',qmDict:'聽寫',qmPinyin:'看拼音寫字',qmMean:'看意思寫字',qmChoice:'看字選意思',qmCloze:'看例句填生詞',qmCustom:'自訂題目',exLabel:'例句'});
Object.assign(I18N.en,{quizSec:'📝 Pop quiz',quizDefTitle:'Pop dictation quiz',quizNotTaken:'Not taken',quizDone:'Done',quizSaved:'Score saved for your teacher ✓',quizWordUnit:'words',quizWriteHint:'Type the correct Chinese…',hwClear:'Clear',hwHint:'Write with your finger or stylus, then submit below.',hwEmpty:'Nothing written yet',hwSaving:'Saving…',qzPendOne:'Sent — your teacher will grade this',qzPendN:'question(s) awaiting your teacher',qzTeacherAudio:'teacher audio',qmAudio:'Listen & write (teacher audio)',qmDict:'Dictation',qmPinyin:'Pinyin → char',qmMean:'Meaning → char',qmChoice:'Pick the meaning',qmCloze:'Fill word in sentence',qmCustom:'Custom questions',exLabel:'Examples'});
Object.assign(I18N.vi,{quizSec:'📝 Kiểm tra nhanh',quizDefTitle:'Kiểm tra chính tả',quizNotTaken:'Chưa làm',quizDone:'Đã xong',quizSaved:'Đã lưu điểm cho giáo viên ✓',quizWordUnit:'từ',quizWriteHint:'Gõ chữ Hán đúng…',hwClear:'Xoá viết lại',hwHint:'Viết bằng ngón tay hoặc bút cảm ứng rồi nộp ở dưới.',hwEmpty:'Bạn chưa viết gì',hwSaving:'Đang lưu…',qzPendOne:'Đã nộp — chờ giáo viên chấm',qzPendN:'câu chờ giáo viên chấm',qzTeacherAudio:'giọng đọc của giáo viên',qmAudio:'Nghe giáo viên đọc rồi viết',qmDict:'Chính tả',qmPinyin:'Pinyin → chữ',qmMean:'Nghĩa → chữ',qmChoice:'Chọn nghĩa',qmCloze:'Điền từ vào câu',qmCustom:'Tự ra đề',exLabel:'Ví dụ'});
Object.assign(I18N.zh,{refShow:'看課文',refHide:'收起課文',discTitle:'問題與討論',discPh:'可以打字回答（選填）…',discSubmit:'送出答案給老師',discResubmit:'重新送出',discRecall:'↩ 撤回',discRecalled:'已撤回，可以繼續修改後再送出',draftSaved:'✓ 已自動儲存，下次打開會保留',myNotes:'我的筆記',nTypeTab:'⌨️ 打字',nDrawTab:'✍️ 手寫',nSave:'💾 儲存',nSaveInk:'💾 儲存手寫',nClear:'清除',nHandHint:'用手指或觸控筆寫',nPh:'在這裡寫筆記，會自動儲存…',nDownWord:'下載 Word 檔',tgDlg:'💬 對話',tgVocab:'📇 生詞',tgGram:'📐 語法',tgWork:'✍️ 作業',tgQ:'題',tgHandout:'📄 講義',tgDone:'✓ 已完成',learnProg:'📊 學習進度',lessonsDone:'課作業完成',fbGave1:'💬 老師給了你',fbGave2:'則回饋，點這裡看 →',discSubmitted:'已送出，等待老師批改',discReviewed:'老師已批改 ✓',discOverall:'老師整體評語',discEmpty:'還沒有作答內容',discSaved:'✓ 已送出給老師',submittedAt:'送出時間',submittedWork:'已送出的作業',swWaiting:'待老師批改',swReviewed:'老師已批改',swFb:'老師有給評語',swOverall:'老師整體評語',swRecall:'撤回這份作業（改一改再送）',swRecallHint:'撤回後可以修改答案，再重新送出給老師',swRecallConfirm:'老師已經批改過了。撤回後會回到「作答中」，你可以修改後重送。老師的評語會保留。要撤回嗎？',swNone:'還沒有送出任何作業'});
Object.assign(I18N.en,{refShow:'Show text',refHide:'Hide text',discTitle:'Questions & Discussion',discPh:'You may type an answer (optional)…',discSubmit:'Submit answers to teacher',discResubmit:'Resubmit',discRecall:'↩ Withdraw',discRecalled:'Withdrawn — you can edit and resubmit',draftSaved:'✓ Saved automatically',myNotes:'My notes',nTypeTab:'⌨️ Type',nDrawTab:'✍️ Draw',nSave:'💾 Save',nSaveInk:'💾 Save',nClear:'Clear',nHandHint:'Write with finger or stylus',nPh:'Write your notes here — saved automatically…',nDownWord:'Download Word',tgDlg:'💬 Dialogue',tgVocab:'📇 Vocab',tgGram:'📐 Grammar',tgWork:'✍️ Homework',tgQ:'q',tgHandout:'📄 Handout',tgDone:'✓ Done',learnProg:'📊 Progress',lessonsDone:'lessons done',fbGave1:'💬 Teacher left you',fbGave2:'feedback — tap to see →',discSubmitted:'Submitted, waiting for teacher',discReviewed:'Teacher reviewed ✓',discOverall:'Overall comment',discEmpty:'Nothing answered yet',discSaved:'✓ Submitted',submittedAt:'Submitted at',submittedWork:'Submitted homework',swWaiting:'Awaiting review',swReviewed:'Reviewed',swFb:'Teacher left comments',swOverall:'Overall comment',swRecall:'Withdraw this work (edit & resend)',swRecallHint:'After withdrawing you can edit your answers and submit again',swRecallConfirm:'Your teacher already reviewed this. Withdrawing returns it to draft so you can edit and resend. The teacher\'s comments are kept. Withdraw?',swNone:'No homework submitted yet'});
Object.assign(I18N.vi,{refShow:'Xem bài đọc',refHide:'Ẩn bài đọc',discTitle:'Câu hỏi & Thảo luận',discPh:'Bạn có thể gõ câu trả lời (không bắt buộc)…',discSubmit:'Gửi câu trả lời cho giáo viên',discResubmit:'Gửi lại',discRecall:'↩ Thu hồi',discRecalled:'Đã thu hồi — có thể sửa và nộp lại',draftSaved:'✓ Đã tự động lưu',myNotes:'Ghi chú của tôi',nTypeTab:'⌨️ Gõ chữ',nDrawTab:'✍️ Viết tay',nSave:'💾 Lưu',nSaveInk:'💾 Lưu chữ viết',nClear:'Xoá',nHandHint:'Viết bằng ngón tay hoặc bút cảm ứng',nPh:'Viết ghi chú ở đây — tự động lưu…',nDownWord:'Tải file Word',tgDlg:'💬 Hội thoại',tgVocab:'📇 Từ vựng',tgGram:'📐 Ngữ pháp',tgWork:'✍️ Bài tập',tgQ:'câu',tgHandout:'📄 Tài liệu',tgDone:'✓ Đã xong',learnProg:'📊 Tiến độ học',lessonsDone:'bài đã xong',fbGave1:'💬 Giáo viên đã để lại',fbGave2:'phản hồi cho bạn, bấm để xem →',discSubmitted:'Đã gửi, chờ giáo viên',discReviewed:'Giáo viên đã chấm ✓',discOverall:'Nhận xét chung',discEmpty:'Chưa có câu trả lời',discSaved:'✓ Đã gửi',submittedAt:'Thời gian nộp',submittedWork:'Bài đã nộp',swWaiting:'Chờ giáo viên chấm',swReviewed:'Đã chấm',swFb:'Có nhận xét',swOverall:'Nhận xét chung của giáo viên',swRecall:'Thu hồi bài này (sửa rồi gửi lại)',swRecallHint:'Sau khi thu hồi bạn có thể sửa câu trả lời rồi gửi lại',swRecallConfirm:'Giáo viên đã chấm bài này. Thu hồi sẽ đưa về bản nháp để bạn sửa và gửi lại. Nhận xét của giáo viên vẫn được giữ. Thu hồi chứ?',swNone:'Chưa nộp bài nào'});
/* STUVI_V993 這些字本來直接寫死在畫面裡，所以越南文學生看到的是中文 */
Object.assign(I18N.zh,{refresh:'重新整理',vfAll:'全部',flkNo:'還沒',flkYes:'會了 👍',strokeBtn:'✍️ 筆順',hwriteBtn:'📝 手寫練習',fmtBold:'粗體',fmtItalic:'斜體',fmtUnder:'底線',fmtHl:'螢光筆',fmtHlNone:'移除螢光',fmtClear:'清除格式',cYellow:'黃',cGreen:'綠',cPink:'粉',cBlue:'藍',cOrange:'橘',collapse:'收起',lsToggle:'點一下展開／收起這一課'});
Object.assign(I18N.cn,{refresh:'刷新',vfAll:'全部',flkNo:'还没',flkYes:'会了 👍',strokeBtn:'✍️ 笔顺',hwriteBtn:'📝 手写练习',fmtBold:'粗体',fmtItalic:'斜体',fmtUnder:'下划线',fmtHl:'荧光笔',fmtHlNone:'移除荧光',fmtClear:'清除格式',cYellow:'黄',cGreen:'绿',cPink:'粉',cBlue:'蓝',cOrange:'橘',collapse:'收起',lsToggle:'点一下展开／收起这一课'});
Object.assign(I18N.en,{refresh:'Refresh',vfAll:'All',flkNo:'Not yet',flkYes:'Got it 👍',strokeBtn:'✍️ Stroke order',hwriteBtn:'📝 Handwriting',fmtBold:'Bold',fmtItalic:'Italic',fmtUnder:'Underline',fmtHl:'Highlighter',fmtHlNone:'Remove highlight',fmtClear:'Clear formatting',cYellow:'Yellow',cGreen:'Green',cPink:'Pink',cBlue:'Blue',cOrange:'Orange',collapse:'Collapse',lsToggle:'Tap to expand or collapse this lesson'});
Object.assign(I18N.vi,{refresh:'Làm mới',vfAll:'Tất cả',flkNo:'Chưa thuộc',flkYes:'Thuộc rồi 👍',strokeBtn:'✍️ Thứ tự nét',hwriteBtn:'📝 Luyện viết tay',fmtBold:'In đậm',fmtItalic:'In nghiêng',fmtUnder:'Gạch chân',fmtHl:'Bút dạ quang',fmtHlNone:'Bỏ dạ quang',fmtClear:'Xoá định dạng',cYellow:'Vàng',cGreen:'Xanh lá',cPink:'Hồng',cBlue:'Xanh dương',cOrange:'Cam',collapse:'Thu gọn',lsToggle:'Chạm để mở hoặc thu gọn bài này'});
Object.assign(I18N.zh,{showPw:'顯示密碼'});Object.assign(I18N.cn,{showPw:'显示密码'});Object.assign(I18N.en,{showPw:'Show password'});Object.assign(I18N.vi,{showPw:'Hiện mật khẩu'});
Object.assign(I18N.zh,{grammar:'語法'});Object.assign(I18N.cn,{grammar:'语法'});Object.assign(I18N.en,{grammar:'Grammar'});Object.assign(I18N.vi,{grammar:'Ngữ pháp'});
Object.assign(I18N.zh,{gTitle:'怎麼使用這個平台',gWelcome:'四個步驟就上手，需要時右上角 ❓ 可以再看一次。',g1t:'看「上課內容」',g1b:'看課文、對話、生詞。點任何中文字就能聽發音、看拼音和意思。',g2t:'聽發音、練生詞',g2b:'點生詞卡片聽老師真人發音；「生詞卡」還能玩測驗和跟讀。',g3t:'做語法練習、送出',g3b:'每個語法下面都有練習。做完按「📤 送出這個語法的練習」交給老師，老師會批改回覆你。',g4t:'作業與成績',g4b:'「作業簿」是老師發佈的作業；「我的成績」看分數和老師評語。',gStart:'開始學習 →',gTip:'💡 之後想再看教學，點右上角的 ❓',gHelp:'怎麼用'});
Object.assign(I18N.cn,{gTitle:'怎么使用这个平台',gWelcome:'四个步骤就上手，需要时右上角 ❓ 可以再看一次。',g1t:'看「上课内容」',g1b:'看课文、对话、生词。点任何中文字就能听发音、看拼音和意思。',g2t:'听发音、练生词',g2b:'点生词卡片听老师真人发音；「生词卡」还能玩测验和跟读。',g3t:'做语法练习、送出',g3b:'每个语法下面都有练习。做完按「📤 送出这个语法的练习」交给老师，老师会批改回复你。',g4t:'作业与成绩',g4b:'「作业簿」是老师發佈的作业；「我的成绩」看分数和老师评语。',gStart:'开始学习 →',gTip:'💡 之后想再看教学，点右上角的 ❓',gHelp:'怎么用'});
Object.assign(I18N.en,{gTitle:'How to use this platform',gWelcome:'Just 4 steps. Tap ❓ (top-right) anytime to see this again.',g1t:'Open “Lessons”',g1b:'Read texts, dialogues and vocabulary. Tap any Chinese character to hear it and see pinyin & meaning.',g2t:'Listen & practice words',g2b:'Tap a vocab card to hear your teacher’s real voice; “Flashcards” also has quizzes and shadowing.',g3t:'Do grammar practice & submit',g3b:'Each grammar point has practice. When done, tap “📤 Submit this grammar set” — your teacher will grade and reply.',g4t:'Workbook & scores',g4b:'“Workbook” is homework your teacher assigns; “My scores” shows grades and teacher comments.',gStart:'Start learning →',gTip:'💡 Tap ❓ (top-right) to see this guide again.',gHelp:'Help'});
Object.assign(I18N.vi,{gTitle:'Cách dùng nền tảng này',gWelcome:'Chỉ 4 bước. Chạm ❓ (góc trên bên phải) để xem lại bất cứ lúc nào.',g1t:'Mở “Nội dung học”',g1b:'Xem bài khoá, hội thoại và từ vựng. Chạm vào chữ Hán để nghe phát âm, xem pinyin và nghĩa.',g2t:'Nghe & luyện từ',g2b:'Chạm thẻ từ để nghe giọng thật của giáo viên; “Thẻ từ” còn có trắc nghiệm và nhại theo.',g3t:'Làm bài ngữ pháp & nộp',g3b:'Mỗi điểm ngữ pháp đều có bài luyện. Làm xong chạm “📤 Nộp phần ngữ pháp này” — giáo viên sẽ chấm và phản hồi.',g4t:'Sách bài tập & điểm',g4b:'“Sách bài tập” là bài giáo viên giao; “Điểm của tôi” xem điểm và nhận xét.',gStart:'Bắt đầu học →',gTip:'💡 Chạm ❓ (góc trên phải) để xem lại hướng dẫn.',gHelp:'Trợ giúp'});
Object.assign(I18N.zh,{dAllLesson:'全部課程',dAllV:'全部生詞',dDlg:'對話生詞',dShort:'短文生詞',dLessonLbl:'選擇課程',dRangeLbl:'生詞範圍',dStart:'開始聽寫',dCntUnit:'個生詞',dNoneRange:'這個範圍還沒有生詞'});
Object.assign(I18N.cn,{dAllLesson:'全部课程',dAllV:'全部生词',dDlg:'对话生词',dShort:'短文生词',dLessonLbl:'选择课程',dRangeLbl:'生词范围',dStart:'开始听写',dCntUnit:'个生词',dNoneRange:'这个范围还没有生词'});
Object.assign(I18N.en,{dAllLesson:'All lessons',dAllV:'All words',dDlg:'Dialogue words',dShort:'Reading words',dLessonLbl:'Choose lesson',dRangeLbl:'Word range',dStart:'Start dictation',dCntUnit:'words',dNoneRange:'No words in this range yet'});
Object.assign(I18N.vi,{dAllLesson:'Tất cả bài',dAllV:'Tất cả từ',dDlg:'Từ hội thoại',dShort:'Từ bài đọc',dLessonLbl:'Chọn bài',dRangeLbl:'Phạm vi từ',dStart:'Bắt đầu chính tả',dCntUnit:'từ',dNoneRange:'Chưa có từ trong phạm vi này'});
Object.assign(I18N.zh,{resTitle:'補充資料'});Object.assign(I18N.cn,{resTitle:'补充资料'});Object.assign(I18N.en,{resTitle:'Materials'});Object.assign(I18N.vi,{resTitle:'Tài liệu'});
Object.assign(I18N.zh,{navInfo:'資訊'});Object.assign(I18N.cn,{navInfo:'资讯'});Object.assign(I18N.en,{navInfo:'Info'});Object.assign(I18N.vi,{navInfo:'Thông tin'});
Object.assign(I18N.zh,{yourClass:'你的團班',classNote:'老師公布給這個班的上課內容與作業都會出現在下面。',myClassDays:'上課記錄',stAtt:'出席',stLeave:'請假',stAbsent:'缺席'});Object.assign(I18N.cn,{yourClass:'你的团班',classNote:'老师公布给这个班的上课内容与作业都会出现在下面。',myClassDays:'上课记录',stAtt:'出席',stLeave:'请假',stAbsent:'缺席'});Object.assign(I18N.en,{yourClass:'Your class',classNote:'Lessons and homework your teacher publishes to this class appear below.',myClassDays:'Class attendance',stAtt:'Present',stLeave:'Leave',stAbsent:'Absent'});Object.assign(I18N.vi,{yourClass:'Lớp của bạn',classNote:'Nội dung và bài tập giáo viên giao cho lớp này sẽ hiện bên dưới.',myClassDays:'Lịch sử buổi học',stAtt:'Có mặt',stLeave:'Xin nghỉ',stAbsent:'Vắng'});
Object.assign(I18N.zh,{watchVideo:'觀看影片',lessonVideo:'課文影片',handoutPreview:'預覽講義'});Object.assign(I18N.cn,{watchVideo:'观看视频',lessonVideo:'课文视频',handoutPreview:'预览讲义'});Object.assign(I18N.en,{watchVideo:'Watch video',lessonVideo:'Lesson video',handoutPreview:'Preview'});Object.assign(I18N.vi,{watchVideo:'Xem video',lessonVideo:'Video bài học',handoutPreview:'Xem trước'});
/* STUVI_V993 「說明」是語法區塊最常用的標籤（沒填標籤時系統自己也填這兩個字），
   本來不在表裡，所以越南文學生看到的是中文。 */
const GP_LBL={'功能':{en:'Function',vi:'Chức năng'},'結構':{en:'Structures',vi:'Cấu trúc'},'否定':{en:'Negative',vi:'Phủ định'},'疑問':{en:'Questions',vi:'Câu hỏi'},'用法':{en:'Usage',vi:'Cách dùng'},'重點':{en:'Notes',vi:'Trọng điểm'},'說明':{en:'Explanation',vi:'Giải thích'},'例句':{en:'Examples',vi:'Câu ví dụ'},'練習':{en:'Practice',vi:'Bài luyện'}};
I18N.zh.resetHint='輸入你的 Email，我們會寄一封重設密碼的連結給你。';
I18N.en.resetHint="Enter your email and we'll send you a reset link.";
I18N.vi.resetHint='Nhập email của bạn, chúng tôi sẽ gửi liên kết đặt lại.';
I18N.zh.needLogin='本平台需以 Email 登入，老師才能掌握每位學習者的學習情形。';
I18N.en.needLogin='Log in with your email so your teacher can track your progress.';
I18N.vi.needLogin='Đăng nhập bằng email để giáo viên theo dõi việc học của bạn.';
/* LANGMENU_V1020 清單裡寫全名，跟教師端一樣；「EN」「VI」看不出來是什麼。 */
const LANGS=[['zh','繁體中文'],['cn','简体中文'],['en','English'],['vi','Tiếng Việt']];
const NATKEYS=['nat0','natTW','natCN','natHK','natVN','natJP','natKR','natUS','natOther'];
const TYPE_LABELS={choice:'單選',fill:'填空',opt:'選填',qa:'問答',order:'重組',match:'配對',write:'手寫',speak:'口說'};

/* ============ helpers ============ */
const $=(s,r=document)=>r.querySelector(s);
const $$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=(s)=>(s==null?"":String(s)).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const _cnCache={};
function t(k){
  if(S.lang==='cn'&&CONV.cn){const z=I18N.zh[k];if(z!=null){if(_cnCache[z]==null)_cnCache[z]=CONV.cn(z);return _cnCache[z];}}
  return (I18N[S.lang]&&I18N[S.lang][k])||I18N.zh[k]||k;
}
function toast(m){const x=$('#toast');x.textContent=m;x.classList.add('show');clearTimeout(x._t);x._t=setTimeout(()=>x.classList.remove('show'),2400);}
const now=()=>new Date().toISOString();
function fmtDate(d){if(!d)return'';const x=new Date(d);if(isNaN(x))return d;return x.getFullYear()+'/'+String(x.getMonth()+1).padStart(2,'0')+'/'+String(x.getDate()).padStart(2,'0');}
function fmtDT(d){if(!d)return'';const x=new Date(d);if(isNaN(x))return d;return fmtDate(d)+' '+String(x.getHours()).padStart(2,'0')+':'+String(x.getMinutes()).padStart(2,'0');}
const AV=['#1E4C86','#0F2740','#B0345C','#5B6BB5','#2F855A','#0E7C86','#7B4DAA','#3F6B4A'];
function avColor(s){let h=0;for(const c of (s||''))h=(h*31+c.charCodeAt(0))>>>0;return AV[h%AV.length];}
/* 頭像 emoji：跟老師後台用同一套規則 */
const AVE=['🌟','⭐','✨','🌈','🌸','🌷','🌻','🌺','🌼','🍀','🍁','🍄','🌵','🪴','🌱','🍎','🍊','🍋','🍇','🍓','🍉','🍒','🍑','🥝','🍍','🥑','🍩','🍪','🧁','🍰','🎈','🎀','🎁','🎯','🎨','🎸','🎺','🎻','🎪','🎭','🚀','🛸','⚽','🏀','🎾','🏐','🎳','🧩','🪁','🔔','💎','👑','🏆','🥇','🧭','⚓','🌍','🌙','☀️','⛅','❄️','🔥','💧','🪐','🧊','📕','📗','📘'];
function avEmoji(x){const isObj=(x&&typeof x==='object');
  const cus=isObj&&x.avatar?String(x.avatar).trim():'';
  if(cus)return cus;
  const n=String(isObj?(x.name||''):(x||''));
  let h=7;for(const c of n)h=(h*131+c.codePointAt(0))>>>0;
  return AVE[h%AVE.length];}
/* DUE_V688 原本這裡沒有回傳 sort，dueRows() 卻拿 di.sort 來排序，
   所以首頁「近期待辦」其實是沒排過的。補回來：越急的排越前面。 */
function dueInfo(due){if(!due)return null;const a=new Date();a.setHours(0,0,0,0);const d=new Date(due);d.setHours(0,0,0,0);
  const diff=Math.round((d-a)/86400000);
  if(diff<0)return{cls:'badge-overdue',label:t('due')+' '+fmtDate(due),diff:diff,sort:diff-1000};
  if(diff===0)return{cls:'badge-soon',label:t('due')+' '+fmtDate(due),diff:0,sort:0};
  if(diff<=3)return{cls:'badge-soon',label:diff+'d · '+fmtDate(due),diff:diff,sort:diff};
  return{cls:'badge-pending',label:t('due')+' '+fmtDate(due),diff:diff,sort:diff};}
function emptyHtml(i,a,b){return `<div class="empty"><div class="big">${i}</div><b>${a}</b><div style="margin-top:6px">${b}</div></div>`;}
function shuffle(arr,seed){let a=arr.slice();let h=0;for(const c of String(seed))h=(h*31+c.charCodeAt(0))>>>0;
  for(let i=a.length-1;i>0;i--){h=(h*1103515245+12345)&0x7fffffff;const j=h%(i+1);const x=a[i];a[i]=a[j];a[j]=x;}return a;}
function audioHtml(url){if(!url)return'';
  const yt=url.match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/))([\w-]{11})/);
  if(yt)return `<div class="audio-wrap"><iframe src="https://www.youtube.com/embed/${yt[1]}" allowfullscreen></iframe></div>`;
  return `<div class="audio-wrap"><audio controls src="${esc(url)}"></audio></div>`;}
function pluckPy(s){let py='';const out=(s||'').replace(/[\[【]([^\]】]*)[\]】]/g,(m,inner)=>{if(/[㐀-鿿]/.test(inner))return m;if(!py)py=inner.trim();return '';}).replace(/\s{2,}/g,' ').replace(/\s+([，,。、；;)）])/g,'$1').trim();return {text:out,py};}
function parseVocab(text){const out=[];(text||'').split('\n').forEach(raw=>{const l0=raw.trim();if(!l0)return;
  const exm=l0.match(/^[-－・·→*]\s*(.+)$/)||l0.match(/^例[:：]\s*(.+)$/);
  if(exm){if(out.length){const pk=pluckPy(exm[1].trim());if(pk.text)out[out.length-1].ex.push(pk.text);if(pk.py&&!out[out.length-1].py)out[out.length-1].py=pk.py;}return;}
  // 課本格式：詞｜詞類｜翻譯｜例句｜例句…（直接貼也能正確呈現）
  if(/[｜|]/.test(l0)){const cols=l0.split(/\s*[｜|]\s*/);if(cols.length>=2){let f=(cols[0]||'').trim(),py='';const pm=f.match(/[\[【]([^\]】]*)[\]】]/);if(pm){py=pm[1].trim();f=f.replace(pm[0],'').trim();}const pos=(cols[1]||'').trim();const bk=pluckPy(cols[2]||'');if(bk.py&&!py)py=bk.py;const back=bk.text;const ex=[];cols.slice(3).forEach(s=>{const pk=pluckPy(s);if(pk.py&&!py)py=pk.py;if(pk.text)ex.push(pk.text);});if(f){out.push({front:f,py,pos,back,ex});return;}}}
  let l=l0,py='';const m=l.match(/[\[【]([^\]】]*)[\]】]/);if(m){py=m[1].trim();l=l.replace(m[0],'').trim();}
  let pos='';const pm=l.match(/[（(]\s*([^（）()]{1,10}?)\s*[）)]/);if(pm){pos=pm[1].trim();l=(l.slice(0,pm.index)+' '+l.slice(pm.index+pm[0].length)).trim();}
  let front,back;
  if(/[=＝]/.test(l)){const p=l.split(/[=＝]/).map(s=>s.trim());front=p[0];back=p.slice(1).filter(Boolean).join(' · ');}
  else{const si=l.search(/[：:\t\s]/);if(si<0){front=l;back='';}else{front=l.slice(0,si).trim();back=l.slice(si+1).replace(/^[：:·\s]+/,'').trim();}}
  out.push({front:(front||'').trim(),py,pos,back,ex:[]});});
  return out;}
function vocabAnno(v){const p=(v&&[...String(v.front||'')].length===1&&PY_OVERRIDE[v.front])||(v&&v.py);if(p&&S.ann==='pinyin')return `<ruby class="vcust">${esc(v.front)}<rt>${esc(p)}</rt></ruby>`;return annotate(v.front);}
/* 生詞意思：預設顯示老師匯入的英文；只有老師「公開越南文」後，才會帶入越南文（不使用機器翻譯） */
function vocabMean(v){return (v&&v.vi)||(v&&v.back)||'';}
/* ===== 拼音／注音 標音 ===== */
const ZH_INIT=[['zh','ㄓ'],['ch','ㄔ'],['sh','ㄕ'],['b','ㄅ'],['p','ㄆ'],['m','ㄇ'],['f','ㄈ'],['d','ㄉ'],['t','ㄊ'],['n','ㄋ'],['l','ㄌ'],['g','ㄍ'],['k','ㄎ'],['h','ㄏ'],['j','ㄐ'],['q','ㄑ'],['x','ㄒ'],['r','ㄖ'],['z','ㄗ'],['c','ㄘ'],['s','ㄙ']];
const ZH_FIN={'':'','a':'ㄚ','o':'ㄛ','e':'ㄜ','ai':'ㄞ','ei':'ㄟ','ao':'ㄠ','ou':'ㄡ','an':'ㄢ','en':'ㄣ','ang':'ㄤ','eng':'ㄥ','er':'ㄦ','ong':'ㄨㄥ','i':'ㄧ','ia':'ㄧㄚ','ie':'ㄧㄝ','iao':'ㄧㄠ','iu':'ㄧㄡ','iou':'ㄧㄡ','ian':'ㄧㄢ','in':'ㄧㄣ','iang':'ㄧㄤ','ing':'ㄧㄥ','iong':'ㄩㄥ','u':'ㄨ','ua':'ㄨㄚ','uo':'ㄨㄛ','uai':'ㄨㄞ','ui':'ㄨㄟ','uei':'ㄨㄟ','uan':'ㄨㄢ','un':'ㄨㄣ','uen':'ㄨㄣ','uang':'ㄨㄤ','ueng':'ㄨㄥ','v':'ㄩ','ve':'ㄩㄝ','van':'ㄩㄢ','vn':'ㄩㄣ'};
const ZH_TONE={'0':'˙','1':'','2':'ˊ','3':'ˇ','4':'ˋ','5':'˙'};
function syl2zh(syl){let mm=(syl||'').match(/^([a-zü]+)([0-5])$/i);if(!mm)return syl||'';let s=mm[1].toLowerCase().replace(/ü/g,'v');let tone=mm[2];
  if(s[0]==='y'){if(s==='yi')s='i';else if(s==='yu')s='v';else if(s.startsWith('yu'))s='v'+s.slice(2);else if(s.startsWith('yi'))s=s.slice(1);else s='i'+s.slice(1);}
  else if(s[0]==='w'){if(s==='wu')s='u';else s='u'+s.slice(1);}
  let ini='',fin=s;for(const[k,v]of ZH_INIT){if(s.startsWith(k)){ini=v;fin=s.slice(k.length);break;}}
  if((ini==='ㄐ'||ini==='ㄑ'||ini==='ㄒ')&&fin[0]==='u')fin='v'+fin.slice(1);
  if(fin==='i'&&['ㄓ','ㄔ','ㄕ','ㄖ','ㄗ','ㄘ','ㄙ'].includes(ini))fin='';
  let body=ini+(ZH_FIN[fin]!=null?ZH_FIN[fin]:fin);
  return (tone==='0'||tone==='5')?('˙'+body):(body+ZH_TONE[tone]);}
function annotate(text){
  if(text==null)return '';
  if(typeof S==='undefined'||S.ann==='off'||!window.pinyinPro)return esc(text);
  let arr;try{arr=pinyinPro.pinyin(text,{type:'all',toneType:S.ann==='zhuyin'?'num':'symbol'});}catch(e){return esc(text);}
  return arr.map(o=>{if(!o.isZh||!o.pinyin)return esc(o.origin);
    const fx=pyFixChar(o.origin);
    const rd=S.ann==='zhuyin'?syl2zh(fx?pyToNum(fx):o.pinyin):(fx||o.pinyin);
    return `<ruby>${esc(o.origin)}<rt>${esc(rd)}</rt></ruby>`;}).join('');
}
/* ===== 發音(TTS)與生字互動 ===== */
/* 一律不使用機器合成語音：沒有真人錄音就不發聲 */
function speak(){return;}
function wordReading(w){if(!window.pinyinPro)return '';try{if(S.ann==='zhuyin'){const arr=pinyinPro.pinyin(w,{type:'all',toneType:'num'});return arr.map(o=>o.isZh?syl2zh(o.pinyin):o.origin).join(' ');}return pinyinPro.pinyin(w,{toneType:'symbol'});}catch(e){return '';}}
/* 臺灣常見讀音修正（與中國大陸不同者）；只在自動產生拼音時套用，老師匯入的拼音優先 */
const TW_PY={'期':'qí','究':'jiù','質':'zhí','危':'wéi','企':'qì','暫':'zhàn','攜':'xī','液':'yì','垃':'lè','圾':'sè','蝸':'guā','跌':'dié','誰':'shéi','和':'hàn','企':'qì','聯':'lián','夾':'jiá','擁':'yǒng','癌':'ái','液':'yì','秘':'mì','熟':'shóu','角':'jiǎo','鑰':'yào','曝':'pù','symbol':''};
delete TW_PY['symbol'];
/* 老師在生詞表裡寫的拼音＝最高優先（課本怎麼標就怎麼念） */
let _VPYC=null,_VPYN=-1;
function vpyMaps(){const n=((typeof S!=='undefined'&&S.lessons)||[]).length;
  if(_VPYC&&_VPYN===n)return _VPYC;
  _VPYN=n;const ch={},wd={};
  try{(S.lessons||[]).forEach(l=>{lessonVocab(l).forEach(v=>{
    const w=String(v.front||'').trim(), py=String(v.py||'').trim();
    if(!w||!py||/[／/]/.test(w)||/[／/]/.test(py))return;
    if(!wd[w])wd[w]=py;
    const cs=[...w].filter(c=>/[\u3400-\u9fff]/.test(c));
    const sy=py.split(/[\s·]+/).filter(Boolean);
    if(cs.length===1&&sy.length===1&&!ch[cs[0]])ch[cs[0]]=sy[0];});});}catch(e){}
  _VPYC={ch,wd};return _VPYC;}
function pyFixChar(c){const m=vpyMaps();return m.ch[c]||TW_PY[c]||null;}
/* 帶調拼音 → 數字調（給注音轉換用） */
const _TMARK={'ā':'a1','á':'a2','ǎ':'a3','à':'a4','ē':'e1','é':'e2','ě':'e3','è':'e4','ī':'i1','í':'i2','ǐ':'i3','ì':'i4','ō':'o1','ó':'o2','ǒ':'o3','ò':'o4','ū':'u1','ú':'u2','ǔ':'u3','ù':'u4','ǖ':'ü1','ǘ':'ü2','ǚ':'ü3','ǜ':'ü4'};
function pyToNum(p){let t='5',out='';for(const c of String(p||'')){const m=_TMARK[c];if(m){out+=m[0];t=m[1];}else out+=c;}return out+t;}

function twReading(w){if(!window.pinyinPro)return '';if(S.ann==='zhuyin')return wordReading(w);try{const arr=pinyinPro.pinyin(w,{type:'all',toneType:'symbol'});return arr.map(o=>o.isZh?(TW_PY[o.origin]||o.pinyin):o.origin).join(' ');}catch(e){return wordReading(w);}}
// 少數嘆詞/多音字，自動拼音會給不好懂的讀音（如「嗯」→ǹg），這裡強制修正
const PY_OVERRIDE={'嗯':'ēn'};
function vpy(v){const f=(v&&v.front)||'';if([...String(f)].length===1&&PY_OVERRIDE[f])return PY_OVERRIDE[f];return (v&&v.py)||twReading(f);}
function flashFront(v){const word=(v&&v.front)||'';const n=[...word].length;const fsz=n<=1?54:n===2?46:n===3?36:n===4?29:n<=6?23:18;
  const rd=(typeof S!=='undefined'&&S.ann==='off')?'':((v&&v.py)||wordReading(word));
  return `<span class="flash-rd">${esc(rd||'')||'&nbsp;'}</span><span class="flash-word" style="font-size:${fsz}px">${esc(word)}</span>`;}
function lessonDialogues(l){
  if(l&&Array.isArray(l.dialogues)&&l.dialogues.length){let ds=l.dialogues;
    if(l.vocab_audio_url&&ds[0]&&!ds[0].vocab_audio_url){ds=ds.slice();ds[0]=Object.assign({},ds[0],{vocab_audio_url:l.vocab_audio_url,vocab_segments:l.vocab_segments||[]});}
    return ds;}
  return [{title:'課文',content:(l&&l.content)||'',vocabulary:(l&&l.vocabulary)||'',audio_url:(l&&l.audio_url)||'',vocab_audio_url:(l&&l.vocab_audio_url)||'',vocab_segments:(l&&l.vocab_segments)||[]}];}
function lessonVocab(l){const out=[];lessonDialogues(l).forEach((d,di)=>{const isSh=/短文/.test(d.title||'');parseVocab(d.vocabulary).forEach((v,vi)=>{out.push(Object.assign({},v,{lessonId:l.id,di,vi,seg:isSh?'short':'dlg'}));});});return out;}
function vocabAll(){const a=[],seen=new Set();myLessons().forEach(l=>lessonVocab(l).forEach(v=>{if(v.front&&!seen.has(v.front)){seen.add(v.front);a.push(v);}}));return a;}
function vocabLessons(){return myLessons().filter(l=>lessonVocab(l).length);}
function vocabScoped(){if(!S.vocabLesson)return vocabAll();const l=S.lessons.find(x=>x.id===S.vocabLesson);if(!l)return vocabAll();const seen=new Set(),out=[];lessonVocab(l).forEach(v=>{if(v.front&&!seen.has(v.front)){seen.add(v.front);out.push(v);}});return out;}
let _segAudio;
function playSegment(url,s,e){const a=_segAudio||(_segAudio=new Audio());a.ontimeupdate=null;const same=a.src===url;if(!same)a.src=url;const go=()=>{try{a.currentTime=s;}catch(_){}a.ontimeupdate=()=>{if(a.currentTime>=e){a.pause();a.ontimeupdate=null;}};a.play().catch(()=>{});};if(same&&a.readyState>=1)go();else a.onloadedmetadata=go;}
function vocabHasAudio(l,di,vi){const d=(l&&lessonDialogues(l)[di])||{};return !!(d.vocab_audio_url&&Array.isArray(d.vocab_segments)&&d.vocab_segments[vi]);}
/* 聽寫專用：有真人音檔就播真人，沒有才用 AI 發音（其他地方一律不用 AI） */
function dictPlay(v){if(!v)return;const l=S.lessons.find(x=>x.id===v.lessonId);if(l&&vocabHasAudio(l,v.di,v.vi))vocabPlay(v.lessonId,v.di,v.vi,v.front);}
function vocabPlay(lid,di,vi,fallbackText){const l=S.lessons.find(x=>x.id===lid);if(!l)return;const d=lessonDialogues(l)[di]||{};const seg=Array.isArray(d.vocab_segments)&&d.vocab_segments[vi];if(d.vocab_audio_url&&seg)playSegment(d.vocab_audio_url,seg.s,seg.e);/* 只播老師上傳的真人音檔，不使用 AI 語音 */}
/* ===== 連續天數 / 收藏 / 複習(SRS) ===== */
function _today(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function _yday(){const d=new Date();d.setDate(d.getDate()-1);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function _plus(n){const d=new Date();d.setDate(d.getDate()+n);return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');}
function actGet(){try{return JSON.parse(localStorage.getItem('hyc_act')||'{}');}catch(e){return {};}}
function bumpActivity(n){const a=actGet(),t=_today();if(a.day!==t){a.streak=(a.day===_yday()?(a.streak||0)+1:1);a.day=t;a.count=0;}a.count=(a.count||0)+(n||1);localStorage.setItem('hyc_act',JSON.stringify(a));saveProgress();}
function actStatus(){const a=actGet(),t=_today();if(a.day===t)return {streak:a.streak||0,count:a.count||0};if(a.day===_yday())return {streak:a.streak||0,count:0};return {streak:0,count:0};}
function starGet(){try{return JSON.parse(localStorage.getItem('hyc_star')||'[]');}catch(e){return [];}}
function isStarred(w){return starGet().includes(w);}
function toggleStar(w){let a=starGet();if(a.includes(w))a=a.filter(x=>x!==w);else a.push(w);localStorage.setItem('hyc_star',JSON.stringify(a));saveProgress();return a.includes(w);}
function srsGet(){try{return JSON.parse(localStorage.getItem('hyc_srs')||'{}');}catch(e){return {};}}
function srsDueList(){const m=srsGet(),t=_today(),out=[],seen=new Set();vocabScoped().forEach(v=>{if(seen.has(v.front))return;seen.add(v.front);const e=m[v.front];if(!e||e.due<=t)out.push(v);});return out;}
function srsGrade(w,know){const m=srsGet(),e=m[w]||{ivl:0};let ivl=know?(e.ivl<1?2:Math.min(Math.round(e.ivl*2.2),60)):1;m[w]={ivl,due:_plus(ivl)};localStorage.setItem('hyc_srs',JSON.stringify(m));saveProgress();}
/* 雲端同步：把連續天數/收藏/SRS 存成一筆特別的 results（lesson_id='__progress'，依 uid，沿用既有規則） */
let _progT=null;
function saveProgress(){if(!S.me)return;clearTimeout(_progT);_progT=setTimeout(async()=>{try{await DB.upsertResult('__progress',S.me.id,{uid:myUid(),last_active:now(),progress:{act:actGet(),star:starGet(),srs:srsGet()}});}catch(e){}},900);}
async function loadProgress(){if(!S.me)return;try{const r=(S.results||[]).find(x=>x.lesson_id==='__progress');
  if(r&&r.progress){const p=r.progress;if(p.act)localStorage.setItem('hyc_act',JSON.stringify(p.act));if(p.star)localStorage.setItem('hyc_star',JSON.stringify(p.star));if(p.srs)localStorage.setItem('hyc_srs',JSON.stringify(p.srs));}
  else if((actGet().day)||(starGet().length)||(Object.keys(srsGet()).length)){saveProgress();}}catch(e){}}
function renderReview(){const r=S.review,v=r.list[r.idx];
  $('#screen').innerHTML=`<button class="btn btn-sm btn-ghost" data-act="back">${t('back')}</button>
   <div class="section-head" style="margin-top:12px"><h2>📅 ${t('review')}</h2><span class="muted">${r.idx+1} / ${r.list.length}</span></div>
   <div class="flash-wrap"><div class="flash ${r.flip?'flip':''}" data-act="revFlip"><div class="flash-inner">
     <div class="flash-face flash-front">${flashFront(v)}<small>${t('flip')}</small></div>
     <div class="flash-face flash-back">${v.pos?'<span class="vpos">'+esc(v.pos)+'</span> ':''}<span>${esc((v.back)||'—')}</span></div></div></div>
   ${r.flip?`<div class="flash-controls"><button class="btn btn-danger" data-act="revGrade" data-know="0">${t('dontKnow')}</button>${vocabHasAudio(S.lessons.find(x=>x.id===v.lessonId),v.di,v.vi)?`<button class="btn btn-spk" data-act="vocabPlay" data-lesson="${v.lessonId}" data-di="${v.di}" data-vi="${v.vi}" data-text="${esc(v.front)}">🔊</button>`:''}<button class="btn btn-primary" data-act="revGrade" data-know="1">${t('know')}</button></div>`:`<div class="flash-controls"><span class="hint">${t('tapFlip')}</span></div>`}</div>`;hydrateVi([v.back]);}
let SHADOW=null,SHADOWMR=null;
function vocabMeaning(w){for(const l of S.lessons){const vs=lessonVocab(l);for(const v of vs){if(v.front===w&&(v.back||v.pos))return (v.pos?'('+v.pos+') ':'')+(v.back||'');}}return null;}
function vocabMeanRaw(w){for(const l of S.lessons){const vs=lessonVocab(l);for(const v of vs){if(v.front===w&&(v.back||v.pos))return {pos:v.pos||'',back:v.back||''};}}return null;}
// --- 英文釋義自動翻譯成越南文（學生英文較弱時，切到 VI 自動把英文意思譯成越南文，譯完快取起來）---
let TRVI={};try{TRVI=JSON.parse(localStorage.getItem('hyc_trvi2')||'{}');}catch(e){TRVI={};}
function viOf(s){if(!s||S.lang!=='vi')return s;return TRVI[s]||s;}
async function fetchVi(s){
  if(!s||TRVI[s]!=null)return TRVI[s];
  // 用 Google 翻譯（自然口語的越南文，不會翻成太漢南/文言的詞）；失敗就維持英文
  try{const r=await fetch('https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=vi&dt=t&q='+encodeURIComponent(s));const j=await r.json();const tx=(j&&j[0]&&j[0].map(x=>x&&x[0]).join(''))||'';
    if(tx&&tx.trim()){TRVI[s]=tx;try{localStorage.setItem('hyc_trvi2',JSON.stringify(TRVI));}catch(e){}return tx;}}catch(e){}
  return null;}
async function ensureVi(arr){if(S.lang!=='vi')return;const need=[...new Set((arr||[]).filter(s=>s&&TRVI[s]==null))];for(const s of need){await fetchVi(s);}}
function applyVi(){if(S.lang!=='vi')return;document.querySelectorAll('[data-trvi]').forEach(el=>{const s=el.getAttribute('data-trvi');if(s&&TRVI[s])el.textContent=TRVI[s];});}
function hydrateVi(arr){if(S.lang!=='vi')return;ensureVi(arr).then(()=>applyVi());}
function annotateWord(w){if(S.ann==='off'||!window.pinyinPro)return esc(w);
  let arr;try{arr=pinyinPro.pinyin(w,{type:'all',toneType:S.ann==='zhuyin'?'num':'symbol'});}catch(e){return esc(w);}
  return arr.map(o=>{if(!o.isZh||!o.pinyin)return esc(o.origin);
    const fx=pyFixChar(o.origin);
    const rd=S.ann==='zhuyin'?syl2zh(fx?pyToNum(fx):o.pinyin):(fx||o.pinyin);
    return `<ruby>${esc(o.origin)}<rt>${esc(rd)}</rt></ruby>`;}).join('');}
function vocabDict(){const dict=[],seen=new Set();S.lessons.forEach(l=>lessonVocab(l).forEach(v=>{const w=v.front;if(w&&w.length>1&&/[㐀-鿿]/.test(w)&&!seen.has(w)){seen.add(w);dict.push(w);}}));dict.sort((a,b)=>b.length-a.length);return dict;}
/* CLNAME_V1011 老師在原文裡標的 {人名} [地名]。
   括號只是記號，學生看到的是顏色和粗體，不是括號。 */
var CLN_RE=/[{｛]([^{}｛｝\n]{1,16})[}｝]|[\[［]([^\[\]［］\n]{1,16})[\]］]/g;
function clNameStrip(t){return String(t==null?'':t).replace(CLN_RE,function(m,a,b){return a!=null?a:b;});}
/* 一個字一個字的點字功能要留著，所以照括號切段，每段各自丟進 prose2 */
function clNameProse(text){
  const s=String(text==null?'':text);
  let out='',i=0,m;CLN_RE.lastIndex=0;
  while((m=CLN_RE.exec(s))!==null){
    if(m.index>i)out+=prose2(s.slice(i,m.index));
    const isPn=m[1]!=null,w=isPn?m[1]:m[2];
    out+='<span class="'+(isPn?'cl-pn':'cl-ln')+'">'+prose2(w)+'</span>';
    i=m.index+m[0].length;}
  if(i<s.length)out+=prose2(s.slice(i));
  return out;}
function clNameEsc(t){
  return esc(String(t==null?'':t)).replace(CLN_RE,function(m,a,b){
    return a!=null?('<span class="cl-pn">'+a+'</span>'):('<span class="cl-ln">'+b+'</span>');});}
function prose2(text){if(text==null)return '';const dict=vocabDict();
  function renderRun(s){let html='',i=0;while(i<s.length){let m=null;for(const w of dict){if(s.substr(i,w.length)===w){m=w;break;}}
    if(m){html+=`<span class="zi" data-act="zi" data-z="${esc(m)}">${annotateWord(m)}</span>`;i+=m.length;}
    else{const ch=s[i];if(/[㐀-鿿]/.test(ch))html+=`<span class="zi" data-act="zi" data-z="${esc(ch)}">${annotateWord(ch)}</span>`;else html+=esc(ch);i++;}}
    return html;}
  // 以「詞」為單位閱讀：用瀏覽器內建中文分詞，每個「詞」是一個可點擊、不換行的單位（而不是一個字一個字）
  const ziSpan=w=>`<span class="zi" data-act="zi" data-z="${esc(w)}">${annotateWord(w)}</span>`;
  let segs=null;try{if(window.Intl&&Intl.Segmenter){segs=[...new Intl.Segmenter('zh',{granularity:'word'}).segment(text)];}}catch(e){}
  if(!segs)return renderRun(text);
  let out='';segs.forEach(o=>{const w=o.segment;
    if(w.length>1&&/[㐀-鿿]/.test(w)){
      // 若這個詞裡剛好含有老師定義的生詞，就用生詞優先切（讓生詞可查釋義）；否則整個詞當一個單位
      /* 只有老師生詞表裡真的有這個詞，才整詞當一個單位；否則拆開（避免「她是」被當成一個詞） */
      const isVocab=dict.indexOf(w)>=0;
      out+='<span class="ci-wrap">'+(isVocab?ziSpan(w):renderRun(w))+'</span>';
    }else{out+=renderRun(w);}});
  return out;}
function showZiPopup(ch,el){
  const M=vpyMaps();
  let py='';
  if(M.wd[ch])py=M.wd[ch];
  else if(window.pinyinPro){try{py=pinyinPro.pinyin(ch,{type:'all',toneType:'symbol'}).map(o=>o.isZh?(pyFixChar(o.origin)||o.pinyin):o.origin).join(' ');}catch(e){py='';}}
  let zh='';try{if(window.pinyinPro){const a=pinyinPro.pinyin(ch,{type:'all',toneType:'num'});
    zh=a.map(o=>{if(!o.isZh)return '';const fx=pyFixChar(o.origin);return syl2zh(fx?pyToNum(fx):o.pinyin);}).join('');}}catch(e){}
  const mr=vocabMeanRaw(ch);let pop=document.getElementById('zi-pop');if(!pop){pop=document.createElement('div');pop.id='zi-pop';pop.className='zi-pop';document.body.appendChild(pop);}
  /* CLRD_V792 文言文：這一句老師標過讀音的話，以老師的為準。
     字典只認現代最常用的音，文言文常常不一樣（年少的「少」讀 shào 不是 shǎo）。 */
  let teach='',inCl=false,tgloss='',tword='';
  try{
    const host=el&&el.closest?el.closest('[data-clrd]'):null;
    if(host){const m=JSON.parse(host.dataset.clrd||'{}');if(m&&m[ch])teach=m[ch];}
    inCl=!!(el&&el.closest&&el.closest('.cl-orig'));
    /* CLGL_V798 老師這一句注釋有講到這個字，就用老師的意思。
       先找一模一樣的單字，找不到就用「包含這個字、最長的那個詞」。 */
    const gh=el&&el.closest?el.closest('[data-clgl]'):null;
    if(gh){const g=JSON.parse(gh.dataset.clgl||'{}');
      if(g[ch]){tgloss=g[ch];tword=ch;}
      else{let best='';Object.keys(g).forEach(k=>{if(k.indexOf(ch)>=0&&k.length>best.length)best=k;});
        if(best){tgloss=g[best];tword=best;}}}
  }catch(e){}
  const pyLine=teach
    ?('<div class="zi-py zi-teach">'+esc(teach)+(inCl?'':('　<span class="zi-tag">'+LT({zh:'這一課',cn:'这一课',en:'This lesson',vi:'Bài này'})+'</span>'))+'</div>'
      +((py&&py!==teach)?('<div class="zi-py zi-alt">'+LT({zh:'一般讀音',cn:'一般读音',en:'Usual reading',vi:'Âm thường dùng'})+' '+esc(py)+(zh?(' · '+esc(zh)):'')+'</div>'):''))
    :('<div class="zi-py">'+esc(py)+(zh?(' · '+esc(zh)):'')+'</div>');
  /* ZICL_V1621 Quinn：「而為什麼出現英文翻譯」「這些意思哪裡來的」。
     文言文裡不要拿現代生詞表的英文意思來解釋；只留老師注釋裡寫的，也不用再貼「這一課」標籤。 */
  const modern=(mr&&!inCl)?`<div class="zi-mean${tgloss?' zi-dim':''}">${tgloss?'<span class="zi-lb">'+LT({zh:'現代',cn:'现代',en:'Modern',vi:'Hiện đại'})+'</span>':''}${mr.pos?'('+esc(mr.pos)+') ':''}<span>${esc((mr.back)||'')}</span></div>`:'';
  const mine=tgloss?`<div class="zi-mine">${inCl?'':`<span class="zi-tag">${LT({zh:'這一課',cn:'这一课',en:'This lesson',vi:'Bài này'})}</span>`}${(tword&&tword!==ch)?`<b>${esc(tword)}</b>`:''}<span>${esc(tgloss)}</span></div>`:'';
  /* ZICL2_V1621 Quinn：「這些都是你亂提供，請不要自作主張」。
     文言文裡點字，只顯示老師自己在注釋寫的東西（讀音、解釋）；老師沒寫到的字就不跳任何東西，
     不拿字典的拼音、也不拿現代生詞表的意思。 */
  /* ZICL3_V1622 Quinn：「可以提供漢語拼音，但是不要亂提供注解」——老師沒寫注釋的字只給拼音 */
  if(inCl&&!tgloss&&!teach&&!py){hideZiPopup();return;}
  const _py=inCl?(teach?('<div class="zi-py zi-teach">'+esc(teach)+'</div>'):(py?('<div class="zi-py">'+esc(py)+'</div>'):'')):pyLine;
  pop.innerHTML=`<button class="zi-x" data-act="ziClose">×</button><div class="zi-big">${esc(ch)}</div>${_py}${mine}${inCl?'':modern}${''/* NOZINOTE_V1620 Quinn：下面那句不用寫 */}`;
  hydrateVi(mr?[mr.back]:[]);
  pop.style.display='block';pop.style.visibility='hidden';const r=el.getBoundingClientRect(),pw=pop.offsetWidth,ph=pop.offsetHeight;
  let left=r.left+r.width/2-pw/2;left=Math.max(8,Math.min(left,window.innerWidth-pw-8));let top=r.top-ph-10;if(top<6)top=r.bottom+10;
  pop.style.left=(left+window.scrollX)+'px';pop.style.top=(top+window.scrollY)+'px';pop.style.visibility='visible';}
function hideZiPopup(){const p=document.getElementById('zi-pop');if(p)p.style.display='none';}
function dictLessonList(){return vocabLessons().slice().sort((a,b)=>((a.order_index||0)-(b.order_index||0)));}
function dictWords(){const sel=S.dictSetup||{lesson:'all',seg:'all'};let ls=dictLessonList();if(sel.lesson!=='all')ls=ls.filter(l=>l.id===sel.lesson);
  const seen=new Set(),out=[];ls.forEach(l=>lessonVocab(l).forEach(v=>{if(sel.seg!=='all'&&v.seg!==sel.seg)return;const k=l.id+'|'+v.front;if(v.front&&/[㐀-鿿]/.test(v.front)&&!seen.has(k)){seen.add(k);out.push(v);}}));return out;}
function renderDictSetup(){const sel=S.dictSetup=S.dictSetup||{lesson:'all',seg:'all'};const ls=dictLessonList();
  const lchips=[['all',t('dAllLesson')]].concat(ls.map(l=>[l.id,''+l.title])).map(([id,lb])=>`<button type="button" class="book-chip${sel.lesson===id?' on':''}" data-act="dictLesson" data-id="${esc(id)}">${esc(lb)}</button>`).join('');
  const schips=[['all',t('dAllV')],['dlg',t('dDlg')],['short',t('dShort')]].map(([id,lb])=>`<button type="button" class="book-chip${sel.seg===id?' on':''}" data-act="dictSeg" data-id="${id}">${esc(lb)}</button>`).join('');
  const n=dictWords().length;
  $('#screen').innerHTML=`<button class="btn btn-sm btn-ghost" data-act="section" data-id="cards">${t('back')}</button>
   <div class="section-head" style="margin-top:12px"><h2>✏️ ${t('dictTitle')}</h2></div>
   <div class="card">
     <div class="hint" style="margin-bottom:6px">${t('dLessonLbl')}</div><div class="book-bar2" style="margin-bottom:14px;flex-wrap:wrap">${lchips}</div>
     <div class="hint" style="margin-bottom:6px">${t('dRangeLbl')}</div><div class="book-bar2" style="margin-bottom:16px;flex-wrap:wrap">${schips}</div>
     <div style="margin-bottom:12px;color:var(--muted)">📋 ${n} ${t('dCntUnit')}</div>
     <button class="btn btn-primary" style="width:100%;padding:13px;font-size:15px" data-act="dictStart" ${n?'':'disabled'}>${n?('▶ '+t('dStart')):t('dNoneRange')}</button>
   </div>`;}
/* ===== 🗣️ 老師現場唸：一頁五題、寫完一次送出 ===== */
let LQ=null;
function renderLiveQuiz(){
  const q=LQ;if(!q){$('#screen').dataset.mode='';renderSection();return;}
  const L=x=>wbL(x);
  if(q.done){
    $('#screen').innerHTML=`<div class="card" style="text-align:center;padding:30px">
      <div style="font-size:44px">✅</div>
      <h3 style="margin:10px 0">${L({zh:'已經送出給老師了',cn:'已经送出给老师了',en:'Sent to your teacher',vi:'Đã nộp cho giáo viên'})}</h3>
      <div class="hint">${L({zh:'老師看過之後會給你回饋，先休息一下。',cn:'老师看过之后会给你回馈，先休息一下。',en:'Your teacher will review it and give feedback.',vi:'Giáo viên sẽ xem và nhận xét sau.'})}</div>
      <button class="btn btn-primary" style="margin-top:16px" data-act="liveExit">${L({zh:'回作業頁',cn:'回作业页',en:'Back',vi:'Quay lại'})}</button></div>`;
    return;}
  const rows=q.list.map((it,i)=>{
    const box=q.hand
      ? `<div class="qz-hwwrap" style="margin-top:8px"><canvas id="lq-hw-${i}" class="hw-canvas qz-hw" width="1000" height="190"></canvas>
         <div class="hw-tools"><button class="btn btn-sm" type="button" data-act="liveHwClear" data-id="${i}">${t('hwClear')}</button><span class="hint">${t('hwHint')}</span></div></div>`
      : `<textarea class="lq-in" id="lq-in-${i}" rows="2" placeholder="${esc(L({zh:'把聽到的整句寫在這裡…',cn:'把听到的整句写在这里…',en:'Type the whole sentence here…',vi:'Gõ cả câu bạn nghe được…'}))}">${esc(q.vals[i]||'')}</textarea>`;
    return `<div class="lq-item"><div class="lq-n">${esc(it.qtext)}</div>${box}</div>`;});
  $('#screen').innerHTML=`<button class="btn btn-sm btn-ghost" data-act="liveExit">${t('back')}</button>
    <div class="section-head" style="margin-top:12px"><h2>📝 ${esc(q.title)}</h2><span class="muted">${q.list.length} ${L({zh:'題',cn:'题',en:'items',vi:'câu'})}</span></div>
    <div class="card"><div class="hint" style="margin-bottom:12px;font-size:14.5px">${L({zh:'聽老師唸，一句一句寫。五句都寫完再按最下面的「送出給老師」。中途可以回去改。',cn:'听老师念，一句一句写。五句都写完再按最下面的「送出给老师」。中途可以回去改。',en:'Listen and type each sentence. Submit once when all are done.',vi:'Nghe giáo viên đọc và gõ từng câu. Viết xong hết rồi mới nộp.'})}</div>
      ${rows.join('')}
      <div style="margin-top:18px;text-align:right"><button class="btn btn-primary" style="padding:12px 26px;font-size:16px" data-act="liveSubmit">${L({zh:'送出給老師',cn:'送出给老师',en:'Submit to teacher',vi:'Nộp cho giáo viên'})}</button></div>
      <div id="lq-msg" class="hint" style="margin-top:8px;text-align:right"></div></div>`;
  if(q.hand){try{setupCanvases();}catch(e){}}
  else{const a=document.getElementById('lq-in-0');if(a)setTimeout(()=>a.focus(),80);}
}
function renderDictation(){const dd=S.dict,v=dd.list[dd.idx];const mode=dd.mode||'dict';
  if(mode==='dict'&&!dd.checked)setTimeout(()=>dictPlay(v),300);
  if(mode==='audio'&&!dd.checked)setTimeout(()=>{const a=document.getElementById('qz-aud');if(a){try{a.currentTime=0;a.play().catch(()=>{});}catch(e){}}},350);
  const head=dd.quiz?('📝 '+esc(dd.quiz.title)):('✏️ '+t('dictTitle'));
  const promptHtml=mode==='dict'?`<button class="btn" data-act="dictReplay">${t('dictReplay')}</button>`
    :mode==='audio'?`<audio id="qz-aud" preload="auto" src="${esc(v.audioUrl||'')}"></audio><button class="btn btn-primary" style="font-size:16px;padding:11px 22px" data-act="qzAudReplay">🔊 ${t('dictReplay')}</button>`
    :mode==='pinyin'?`<div class="quiz-prompt">${esc(v.py||'')||annotate(v.front)}</div>`
    :mode==='cloze'?`<div class="quiz-prompt cloze">${esc(clozeSentence(v))}</div>`
    :mode==='live'?`<div class="quiz-prompt cloze" style="font-size:26px">${esc(v.qtext||'')}</div><div class="hint" style="margin-top:6px">${esc(wbL({zh:'聽老師唸，聽完把整句寫下來。',cn:'听老师念，听完把整句写下来。',en:'Listen to your teacher and type the whole sentence.',vi:'Nghe giáo viên đọc rồi gõ lại cả câu.'}))}</div>`
    :mode==='custom'?`<div class="quiz-prompt cloze">${esc(v.qtext||'')}</div>`
    :`<div class="quiz-prompt">${esc(v.back||'')}</div>`;
  $('#screen').innerHTML=`<button class="btn btn-sm btn-ghost" data-act="back">${t('back')}</button>
   <div class="section-head" style="margin-top:12px"><h2>${head}</h2><span class="muted">${dd.idx+1} / ${dd.list.length}</span></div>
   <div class="card" style="text-align:center">${promptHtml}
     ${dd.hand
       ? (dd.checked
          ? `<div style="margin:14px 0">${dd.val?`<img class="hw-img" src="${esc(dd.val)}" alt="">`:`<span class="hint">${t('blank')}</span>`}</div>`
          : `<div class="qz-hwwrap" style="margin:14px 0"><canvas id="qz-hw-${dd.idx}" class="hw-canvas qz-hw" width="1000" height="300"></canvas>
             <div class="hw-tools"><button class="btn btn-sm" type="button" data-act="qzHwClear">${t('hwClear')}</button><span class="hint">${t('hwHint')}</span></div></div>`)
       : `<div style="margin:14px 0"><input id="dict-in" class="blank-inp" style="width:100%;max-width:280px;font-size:22px;text-align:center" ${dd.checked?'disabled':''} value="${esc(dd.val||'')}" placeholder="${esc(mode==='dict'?t('dictType'):t('quizWriteHint'))}"></div>`}
     ${dd.checked?`${dd.ok===null?`<div class="q-feedback hw-pending">⏳ ${t('qzPendOne')}</div>`:`<div class="q-feedback ${dd.ok?'ok':'no'}">${dd.ok?'✓ '+t('correct'):'✗ '+t('wrong')} <span class="ans">｜${t('ans')}：${annotate(v.front)}</span></div>`}<button class="btn btn-primary" style="margin-top:12px" data-act="dictNext">${dd.idx+1>=dd.list.length?t('finishBack'):t('dictNext')}</button>`:`<button class="btn btn-primary" data-act="dictCheck">${t('dictCheck')}</button>`}</div>`;
  if(!dd.checked){if(dd.hand){try{setupCanvases();}catch(e){}}else{const inp=document.getElementById('dict-in');if(inp)inp.focus();}}}
function renderQuizChoice(){const dd=S.dict,v=dd.list[dd.idx];
  if(!dd._opts)dd._opts={};let opts=dd._opts[dd.idx];
  if(!opts){const others=dd.list.filter((x,i)=>i!==dd.idx&&(x.back||'').trim()&&x.back!==v.back);const dist=shuffle(others.slice(),Math.random()+'').slice(0,3).map(x=>x.back);opts=shuffle([v.back,...dist],Math.random()+'');dd._opts[dd.idx]=opts;}
  $('#screen').innerHTML=`<button class="btn btn-sm btn-ghost" data-act="back">${t('back')}</button>
   <div class="section-head" style="margin-top:12px"><h2>📝 ${esc(dd.quiz.title)}</h2><span class="muted">${dd.idx+1} / ${dd.list.length}</span></div>
   <div class="card" style="text-align:center"><div class="quiz-char">${annotate(v.front)}</div>
     <div class="quiz-opts">${opts.map(o=>`<button class="btn quiz-opt${dd.checked?(o===v.back?' is-ok':(o===dd.val?' is-no':'')):''}" data-act="quizPick" data-v="${esc(o)}" ${dd.checked?'disabled':''}>${esc(o)}</button>`).join('')}</div>
     ${dd.checked?`<div class="q-feedback ${dd.ok?'ok':'no'}">${dd.ok?'✓ '+t('correct'):'✗ '+t('wrong')+'　'+t('ans')+'：'+esc(v.back)}</div><button class="btn btn-primary" style="margin-top:12px" data-act="dictNext">${dd.idx+1>=dd.list.length?t('finishBack'):t('dictNext')}</button>`:''}</div>`;}
function renderReviewDone(){const r=S.review;S.review=null;$('#screen').dataset.mode='';$('#screen').innerHTML=`<div class="card" style="text-align:center"><div style="font-size:40px">🎉</div><h3>${t('revFinish')}</h3><div class="muted" style="margin-top:6px">${t('know')} ${r.know} / ${r.list.length}</div><button class="btn btn-primary" style="margin-top:14px" data-act="section" data-id="cards">${t('finishBack')}</button></div>`;}
function sentLessonId(){return S.vocabLesson||((vocabLessons().length===1)?vocabLessons()[0].id:'');}
/* ══════ STUORIG_V1534 「你原本寫的 / 老師改的」並排 ══════
   Quinn：老師改過學生寫的字之後，學生打開作業看到的是<b>改好的那一版</b>，
   他看不到自己原本寫錯什麼，訂正的意義少一半。
   原文其實一直都存著——老師按儲存時 grade-edit 會先備份一次：
     作業簿／問題與討論／語法練習 → answers_orig（跟 answers 同一組 key）
     造句                        → items_orig（陣列，照 word 對）
   而且會寫一個 stu_edited_at 表示「老師動過學生的字」。
   學生端從來沒有讀這兩個欄位，這裡補上。
   規則：
     · 老師沒動過（沒有 stu_edited_at）就什麼都不顯示，畫面不變。
     · 這一題原文跟現在顯示的一樣（老師只改了別題）也不顯示。
     · 只多一塊灰色的小框，不動原本那一行，所以不會影響任何既有版面。 */
function stuOrigRaw(doc,key){
  try{
    if(!doc||!doc.stu_edited_at)return '';
    var o=doc.answers_orig;if(!o)return '';
    var v=o[key];
    return (v==null)?'':String(v);
  }catch(e){return '';}
}
function stuOrigWord(doc,word){
  try{
    if(!doc||!doc.stu_edited_at)return '';
    var arr=doc.items_orig;if(!Array.isArray(arr))return '';
    for(var i=0;i<arr.length;i++){
      var it=arr[i];
      if(it&&String(it.word)===String(word))return String(it.sentence||'');
    }
    return '';
  }catch(e){return '';}
}
function stuOrigBox(orig,shown){
  var o=String(orig==null?'':orig).trim();
  if(!o)return '';
  if(o===String(shown==null?'':shown).trim())return '';
  return '<div class="orig-box"><div class="orig-h">'
    +esc(LT({zh:'你原本寫的',cn:'你原本写的',en:'What you wrote',vi:'Bạn đã viết'}))+'</div>'
    +'<div class="orig-v">'+esc(o).replace(/\n/g,'<br>')+'</div>'
    +'<div class="orig-n">'+esc(LT({zh:'上面那一句是老師改過的',cn:'上面那一句是老师改过的',
        en:'The line above is your teacher\u2019s corrected version',
        vi:'Câu ở trên là bản giáo viên đã sửa'}))+'</div></div>';
}
function stuOrigHtml(doc,key,shown){return stuOrigBox(stuOrigRaw(doc,key),shown);}
/* GSHEET_V1641 老師在批改分頁直接改學生的句子，改好的存在 doc.fix[題目代號]。
   這裡畫成紅筆刪改：刪掉的劃線、補上的加底線。 */
/* FBVI_V1671 Quinn：「學生是初級，用越南文模式時，把『建議修改』這些詞翻成越南文」。
   老師的建議開頭是符號（✓ ✎ ✗ ○）和「改成：」，這些是固定的字，學生看不懂中文就不知道是什麼意思。
   越南文／英文介面：符號後面補上那一國的說明，「改成：」換成「Sửa thành:」。老師自己寫的中文評語不動。 */
function fbTxt(raw){let s=String(raw==null?'':raw);if(S.lang==='zh'||S.lang==='cn')return s;
  const lab={'✓':{en:'All good',vi:'Đúng rồi'},'✎':{en:'Needs a fix',vi:'Nên sửa'},'✗':{en:'Incorrect',vi:'Sai'},'○':{en:'Not answered',vi:'Chưa trả lời'}};
  const L=o=>(o&&(o[S.lang]||o.en))||'';
  s=s.replace(/^\s*([✓✎✗○])\s*/,(m,c)=>c+' '+L(lab[c])+(s.replace(/^\s*[✓✎✗○]\s*/,'').trim()?' · ':''));
  s=s.replace(/改成：/g,L({en:'Correction: ',vi:'Sửa thành: '})).replace(/也可以這樣說/g,L({en:'You could also say',vi:'Cũng có thể nói'}));
  return s;}
function fixDiffHtml(a,b){
  a=Array.from(String(a||''));b=Array.from(String(b||''));
  const n=a.length,m=b.length;if(n*m>90000)return '<del>'+esc(a.join(''))+'</del><ins>'+esc(b.join(''))+'</ins>';
  const L=[];for(let i=0;i<=n;i++)L.push(new Array(m+1).fill(0));
  for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)L[i][j]=a[i]===b[j]?L[i+1][j+1]+1:Math.max(L[i+1][j],L[i][j+1]);
  let out='',mode='',buf='';
  const flush=()=>{if(!buf)return;const t=esc(buf);out+=mode==='d'?'<del>'+t+'</del>':(mode==='i'?'<ins>'+t+'</ins>':t);buf='';};
  const push=(md,ch)=>{if(md!==mode){flush();mode=md;}buf+=ch;};
  let i=0,j=0;
  while(i<n&&j<m){if(a[i]===b[j]){push('s',a[i]);i++;j++;}else if(L[i+1][j]>=L[i][j+1]){push('d',a[i]);i++;}else{push('i',b[j]);j++;}}
  while(i<n){push('d',a[i]);i++;}while(j<m){push('i',b[j]);j++;}
  flush();return out;}
function fixHtml(doc,key,orig){
  const fx=doc&&doc.fix_text&&doc.fix_text[key];/* BETTER_V1644 */
  if(fx==null||String(fx).trim()===''||String(fx)===String(orig||'').trim())return '';
  const ok=/^\s*✓/.test(String((doc.feedback||{})[key]||''));
  if(ok)return '<div class="wb-fix ok"><div class="wb-fix-l">👍 '+esc(LT({zh:'也可以這樣說',cn:'也可以这样说',en:'You could also say',vi:'Cũng có thể nói'}))/* ALSO_V1646 */+'</div><div class="wb-fix-t">'+esc(fx)+'</div></div>';
  return '<div class="wb-fix"><div class="wb-fix-l">✍️ '+esc(LT({zh:'老師的修改',cn:'老师的修改',en:"Teacher's correction",vi:'Giáo viên sửa'}))+'</div><div class="wb-fix-t">'+fixDiffHtml(String(orig||'').trim(),fx)+'</div></div>';}

/* REDPEN2_V1659 Quinn 選的第 5 項：造句、討論題也看得到「✍️ 老師的修改」。
   老師在批改頁改句子，這兩種會寫成建議開頭的「改成：…」。這裡把那一行拆出來，
   跟作業簿一樣畫成紅筆刪改（✓＝「👍 也可以這樣說」），剩下的評語照舊顯示。 */
function fbFixNote(note,orig,lab){
  const raw=String(note||'');const m=raw.match(/^\s*([✓✎✗○])?\s*改成：([^\n]*)\n?([\s\S]*)$/);
  if(!m||!m[2].trim()||m[2].trim()===String(orig||'').trim())return raw.trim()?('<div class="fb-note">💬 '+lab+'：'+esc(fbTxt(raw))+'</div>'):'';
  const sym=m[1]||'',fx=m[2].trim(),rest=(m[3]||'').trim();
  const box=fixHtml({fix_text:{k:fx},feedback:{k:sym}},'k',orig);
  return box+(rest?('<div class="fb-note">💬 '+lab+'：'+esc(rest)+'</div>'):'');}
function renderSentence(){
  const dd=S.sent,doc=dd.doc;const fb=(doc&&doc.feedback)||{};
  const submitted=doc&&doc.status==='submitted',reviewed=doc&&doc.status==='reviewed';
  const cards=dd.words.map(w=>{const val=dd.vals[w.front]!=null?dd.vals[w.front]:'';const note=fb[w.front];
    return `<div class="card sent-card">
      <div class="sent-word">${vocabAnno({front:w.front,py:w.py})}${w.pos?' <span class="vpos">'+esc(w.pos)+'</span>':''} <span class="sent-mean">${esc((w.back)||'')}</span></div>
      <textarea class="qa-inp sent-inp" data-w="${esc(w.front)}" rows="2" placeholder="${esc(t('sentPh'))}">${esc(val)}</textarea>
      ${stuOrigBox(stuOrigWord(doc,w.front),val)/* STUORIG_V1534 */}
      ${note?fbFixNote(note,(stuOrigWord(doc,w.front)||val),t('sentFb')):''}
    </div>`;}).join('');
  $('#screen').innerHTML=`<button class="btn btn-sm btn-ghost" data-act="back">${t('back')}</button>
    <div class="section-head" style="margin-top:12px"><h2>✍️ ${t('sentTitle')}</h2></div>
    <div class="hint" style="margin:4px 0 12px">${t('sentHint')}</div>
    ${submitted?`<div class="notice" style="margin-bottom:12px">📨 ${t('sentSubmitted')}</div>`:''}
    ${reviewed?`<div class="notice" style="margin-bottom:12px">✅ ${t('sentReviewed')}</div>`:''}
    <div class="cards">${cards}</div>
    ${(reviewed&&doc.overall)?`<div class="card fb-overall" style="margin-top:6px"><b>${t('sentOverall')}</b><div style="margin-top:4px">${esc(doc.overall)}</div></div>`:''}
    ${(!S.preview||S.tryMode)?`<button class="btn btn-accent" style="width:100%;padding:13px;margin-top:8px" data-act="sentSubmit">${S.tryMode?'📤 送出（試做，不會存）':((submitted||reviewed)?t('sentResubmit'):t('sentSubmit'))}</button>`:''}`;
  hydrateVi(dd.words.map(w=>w.back));
}
function genVocabQuiz(){const list=vocabScoped().filter(v=>/[㐀-鿿]/.test(v.front));if(list.length<2)return [];
  const reads=list.map(v=>wordReading(v.front)||v.front);
  const qs=list.map((v,i)=>{const correct=reads[i];const pool=[...new Set(reads.filter((r,j)=>j!==i&&r&&r!==correct))];
    const opts=shuffle(pool,Math.random()+'').slice(0,3);opts.push(correct);const sh=shuffle(opts,Math.random()+'');
    return {id:'vq-'+i,type:'choice',prompt:'「'+v.front+'」'+(S.ann==='zhuyin'?'的注音':'的拼音')+'是？',options:sh,answer:sh.indexOf(correct)};
  }).filter(q=>q.options.length>=2);
  return shuffle(qs,Math.random()+'').slice(0,10);}
function genVocabMatch(){const list=shuffle(vocabScoped().slice(),Math.random()+'').filter(v=>v.front);
  if(list.length<2)return [];
  // 當課全部生詞都出現；每組最多 10 個（下拉選單才不會太長），平均分成幾組
  const MAX=10,groups=Math.max(1,Math.ceil(list.length/MAX)),per=Math.ceil(list.length/groups),out=[];
  for(let g=0;g<groups;g++){const chunk=list.slice(g*per,(g+1)*per);if(chunk.length<1)continue;
    out.push({id:'vm'+g,type:'match',options:chunk.map(v=>({l:v.front,r:v.back||wordReading(v.front)||v.front}))});}
  return out;}
// 例句若是對話（A：… B：…），在換人說話處自動斷行成兩行以上
const _PYBRK=/([㐀-鿿。，、；：！？）」』\.\?!])[ 　\t]+(?=[A-Za-zÀ-ɏḀ-ỿ])/g;
function pyBreak(s){return String(s||'').replace(_PYBRK,'$1\n');}
function exDlg(s){return pyBreak(String(s||'')).replace(/([。！？?!.]?)[\s／/]+(?=[^\s，,。！？?!.：:、；;／/]{1,4}[：:])/g,'$1\n').split('\n').map(x=>x.trim()).filter(Boolean).map(x=>annotate(x)).join('<br>');}
function examplesHtml(text){const lines=(text||'').split('\n').map(s=>s.trim()).filter(Boolean);if(!lines.length)return '';
  return `<details class="disc ex-fold"><summary>${t('examples')}</summary><div class="ex-list" style="margin-top:8px">${lines.map(s=>`<div class="ex-item">${exDlg(s)}</div>`).join('')}</div></details>`;}
function dlgHasAudio(l){return lessonDialogues(l).some(d=>d.audio_url);}
function lessonHasContent(l){return lessonDialogues(l).some(d=>d.content||parseVocab(d.vocabulary).length||d.audio_url||d.image_url||(d.discussion||'').trim())||(l.grammar_points&&l.grammar_points.length)||questionsOf(l.id).length||l.key_points||l.examples||l.video_url||(l.activities||'').trim()||(l.culture||'').trim();}
function lessonHasDisc(l){return lessonDialogues(l).some(d=>(d.discussion||'').split('\n').some(s=>s.trim()));}
function vocabBlockHtml(l,di,vocab,chips){
  const L=(m)=>LT(m);
  const H_W=L({zh:'生詞',cn:'生词',en:'Word',vi:'Từ vựng'});
  const H_P=L({zh:'拼音',cn:'拼音',en:'Pinyin',vi:'Phiên âm'});
  const H_C=L({zh:'詞類',cn:'词类',en:'Type',vi:'Từ loại'});
  const H_M=L({zh:'翻譯',cn:'翻译',en:'Meaning',vi:'Nghĩa'});
  /* HWVOC_V1563 整課一起練：把這一課生詞裡的漢字去掉重複，照順序一個一個描。
     走的是手寫區本來就有的「練字模式」（不會送出，純練）。 */
  const _hwCs=(function(){const seen={},cs=[];
    (vocab||[]).forEach(v=>[...String((v&&v.front)||'')].forEach(c=>{
      if(!/[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/.test(c)||seen[c])return;seen[c]=1;cs.push(c);}));
    return cs.join('');})();
  const _hwBar=_hwCs?('<div class="vhw-bar"><button type="button" class="vex-btn" data-act="hwVocAll" '
    +'data-chars="'+esc(_hwCs)+'" data-lesson="'+esc(l.id)+'">✍️ '
    +esc(LT({zh:'練這一課的字',cn:'练这一课的字',en:'Write the characters',vi:'Luyện viết chữ'}))
    +'（'+[..._hwCs].length+'）</button>'
    +'<span class="hint">'+esc(LT({zh:'一個一個描，有米字格和筆順',cn:'一个一个描，有米字格和笔顺',
      en:'One by one, with a grid and stroke order',vi:'Viết từng chữ, có ô kẻ và thứ tự nét'}))+'</span></div>'):'';
  /* VOCREC_V2098 Quinn：「學生那邊生詞可以給學生錄音句子，然後給我聽」——生詞表上面多一顆「錄例句給老師聽」，
     開的是跟課文「逐句跟讀」同一個錄音視窗，送出後老師在後台同一個地方聽、寫回饋（標題是「生詞例句」）。 */
  const _svN=(vocab||[]).reduce((a,v)=>a+((v&&Array.isArray(v.ex))?v.ex.filter(x=>String(x||'').trim()).length:0),0);
  const _svBar=(_svN&&!S.preview)?('<div class="vhw-bar"><button type="button" class="vex-btn" data-act="shadowVocab" data-id="'+esc(l.id)+'::'+di+'">🎤 '+esc(LT({zh:'錄例句給老師聽',cn:'录例句给老师听',en:'Record the examples for your teacher',vi:'Ghi âm câu ví dụ gửi giáo viên'}))+'（'+_svN+'）</button>'
    +'<span class="hint">'+esc(LT({zh:'一句一句錄，錄好按送出',cn:'一句一句录，录好按送出',en:'One sentence at a time, then send',vi:'Ghi từng câu rồi bấm gửi'}))+'</span></div>'):'';
  let out=_hwBar+_svBar+'<div class="vocab-rows vtab">'
    +`<div class="vtab-h">${esc(H_W)}</div><div class="vtab-h">${esc(H_P)}</div><div class="vtab-h">${esc(H_C)}</div><div class="vtab-h">${esc(H_M)}</div><div class="vtab-h"></div>`;
  vocab.forEach((v,k)=>{
    const hasEx=v.ex&&v.ex.length;
    const exId='vex-'+l.id+'-'+di+'-'+k;
    const chip=vocabHasAudio(l,di,k)
      ? `<button type="button" class="vocab-chip" data-act="vocabPlay" data-lesson="${l.id}" data-di="${di}" data-vi="${k}" data-text="${esc(v.front)}">${esc(v.front)}<span class="spk">🔊</span></button>`
      : `<span class="vocab-chip">${esc(v.front)}</span>`;
    const rd=vpy(v);
    out+=`<div class="vtab-c vt-w" data-l="${esc(H_W)}">${chip}</div>`
      +`<div class="vtab-c vt-py" data-l="${esc(H_P)}">${rd?esc(rd):''}</div>`
      +`<div class="vtab-c vt-pos" data-l="${esc(H_C)}">${v.pos?`<span class="vpos">${esc(v.pos)}</span>`:''}</div>`
      +`<div class="vtab-c vt-mean" data-l="${esc(H_M)}">${v.back?esc(vocabMean(v)):''}</div>`
      /* ══════ HWVOC_V1563 生詞表每一列加手寫 ══════
         Quinn：「我還想要製作一個漢字手寫區，就是練習生詞那邊」。
         手寫區（米字格、描紅底字、筆順示範、橡皮擦、送出給老師批改）TZS_V1496
         就做好了，只是入口一直只在「🃏 單字卡」那一頁，課程內容的生詞表沒有，
         所以她在生詞那邊找不到。這裡補上入口，開的是同一個手寫區、同一份紀錄
         （送出過的會顯示 📤，老師看過的顯示 ✅），不是另外做一套。 */
      +`<div class="vtab-c vt-act">${hasEx?`<button type="button" class="vex-btn" data-act="vexTog" data-id="${exId}">📝 ${t('exLabel')}（${v.ex.length}）</button>`:''}`
        +`<button type="button" class="vex-btn vhw-btn" data-act="hwrite" data-text="${esc(v.front)}" data-lesson="${esc(l.id)}" title="${esc(LT({zh:'在米字格裡手寫這個詞，可以看筆順，寫完可以送給老師看',cn:'在米字格里手写这个词，可以看笔顺，写完可以送给老师看',en:'Write this word in the grid, with stroke order; you can send it to your teacher',vi:'Viết từ này trong ô kẻ, có thứ tự nét; viết xong có thể gửi cho giáo viên'}))}">✍️</button>`
      +`</div>`
      +(hasEx?`<div class="vtab-ex hide" id="${exId}">${v.ex.map(x=>`<div class="ex-item">${exDlg(x)}</div>`).join('')}</div>`:'');
  });
  return out+'</div>';}
function ytId(u){const m=String(u||'').match(/(?:youtu\.be\/|youtube\.com\/(?:watch\?v=|embed\/|shorts\/))([\w-]{11})/);return m?m[1]:'';}
function videoHtml(url){url=(url||'').trim();if(!url)return '';const yid=ytId(url);
  const inner=yid?`<div class="video-frame" style="position:relative;padding-bottom:56.25%;height:0;border-radius:10px;overflow:hidden"><iframe src="https://www.youtube.com/embed/${yid}" style="position:absolute;top:0;left:0;width:100%;height:100%;border:0" allowfullscreen loading="lazy"></iframe></div>`:`<a class="btn btn-accent" href="${esc(url)}" target="_blank" rel="noopener" style="text-decoration:none">🎬 ${t('watchVideo')}</a>`;
  return `<details class="disc" open style="margin-bottom:12px"><summary style="font-weight:600">🎬 ${t('lessonVideo')}</summary><div style="margin-top:10px">${inner}</div></details>`;}
/* 課室活動、寫作練習這種「要做的事」不是課文，不用逐句跟讀 */
function noShadow(title){return /課室活動|聽說活動|寫作練習|寫一封|問卷|活動/.test(String(title||''));}
function dialogueBlockHtml(l,di,opts){opts=opts||{};
  const d=lessonDialogues(l)[di];if(!d)return '';
  if(!(d.content||d.audio_url||d.image_url))return '';
  return `<div class="dlg-block"><div class="dlg-block-h">${esc(secName(d.title||('對話'+(di+1))))}</div><div class="dlg-fold-body">
    ${d.image_url?`<div class="lesson-block ls-pic"><img class="ls-img" src="${esc(d.image_url)}" alt="" data-act="picBig" data-src="${esc(d.image_url)}"><div class="ls-img-hint">🔍 ${LT({zh:'點圖可放大',cn:'点图可放大',en:'Tap the image to enlarge',vi:'Bấm vào ảnh để phóng to'})}</div></div>`:''}
    ${d.audio_url?`<div class="lesson-block"><div class="lesson-label">${t('audio')}</div>${audioHtml(d.audio_url)}</div>`:''}
    ${d.content?`<div class="dlg-text"><div class="prose lookup">${prose2(d.content)}</div>${noShadow(d.title)?'':`<div style="margin:8px 0 4px"><button class="btn btn-sm" data-act="shadowDlg" data-id="${l.id}::${di}">🗣 ${t('shadowDlg')}</button></div>`}</div>`:''}
    ${dlgExtraHtml(d)}
  </div></div>`;}
/* TXT_PYEN_V43 課本本來就有的「課文拼音」和「課文英譯」，收起來放在課文下面，點開才看得到，
   平常學生先看漢字，需要時才對照。 */
function dlgExtraHtml(d){
  const py=String((d&&d.content_py)||'').trim(), en=String((d&&d.content_en)||'').trim();
  if(!py&&!en)return '';
  const L=S.lang||'zh';
  const T={py:{zh:'課文拼音',cn:'课文拼音',en:'Text in Pinyin',vi:'Phiên âm bài khoá'},
           en:{zh:'課文英譯',cn:'课文英译',en:'Text in English',vi:'Bản dịch tiếng Anh'}};
  const box=(lab,txt)=>`<details class="dlg-extra"><summary>${esc(lab)}</summary><div class="dlg-extra-b">${esc(txt).replace(/\n/g,'<br>')}</div></details>`;
  return `<div class="dlg-extras">${py?box(T.py[L]||T.py.zh,py):''}${en?box(T.en[L]||T.en.zh,en):''}</div>`;}
function vocabSectionHtml(l,di,opts){opts=opts||{};
  const d=lessonDialogues(l)[di];if(!d)return '';const vocab=parseVocab(d.vocabulary);if(!vocab.length)return '';
  if(l&&l.vi_release){const vis=(d.vocab_vi||'').split('\n').map(s=>s.trim());vocab.forEach((v,i)=>{if(vis[i])v.vi=vis[i];});}
  const chips=vocab.map((v,k)=>`<button type="button" class="vocab-chip" data-act="vocabPlay" data-lesson="${l.id}" data-di="${di}" data-vi="${k}" data-text="${esc(v.front)}">${vocabAnno(v)}<span class="spk">🔊</span></button>`).join('');
  const ttl=(d.title||'').trim();
  const vau=(d.vocab_audio_url||'').trim()
    ?`<div class="lesson-block"><div class="lesson-label">${LT({zh:'生詞朗讀',cn:'生词朗读',en:'Vocabulary audio',vi:'Đọc từ vựng'})}</div>${audioHtml(d.vocab_audio_url)}</div>`:'';
  /* STUVI_V993 全形括號只有中文用；段落名（對話一…）走 secName 翻譯 */
  const _p=((S.lang==='zh'||S.lang==='cn')?['（','）']:[' (',')']);
  return `<details class="disc sub-fold" open><summary>${t('vocab')}${ttl?(_p[0]+esc(secName(ttl))+_p[1]):''}</summary>${vau}${vocabBlockHtml(l,di,vocab,chips)}</details>`;}
function discSectionHtml(l,di,opts){opts=opts||{};const answerable=!!opts.answerable;const doc=opts.doc||null;const fb=(doc&&doc.feedback)||{};const ans=(doc&&doc.answers)||{};
  const d=lessonDialogues(l)[di];if(!d)return '';const discQs=(d.discussion||'').split('\n').map(s=>s.trim().replace(/^\d+\s*[.、）)．]\s*/,'')).filter(Boolean);if(!discQs.length)return '';
  const blockDone=!!(doc&&discQs.some((q,qi)=>{const a=ans[di+'_'+qi];return a!=null&&String(a).trim()!=='';}));const bt=(d.title||'').trim();
  const rkey=l.id+'::'+di;const refOn=(S.discRef&&S.discRef[rkey]===false)?false:true;
  const _rt=(d.title||'').trim();
  /* WARMUP_V1617 「課文一：擁有言論自由…」這種長名字，取冒號前面的「課文一」，不要寫成「對話」 */
  const _rh=_rt.split(/[：:]/)[0].trim();
  const _rlab=(_rt&&[..._rt].length<=6)?_rt:((_rh&&_rh!==_rt&&[..._rh].length<=6)?_rh:(/短文/.test(_rt)?t('shortText'):(/^課文/.test(_rt)?'課文':t('dlgText'))));
  const refTxt=(d.content||'').trim()?`<aside class="disc-ref${refOn?'':' off'}" data-ref="${esc(rkey)}"><div class="disc-ref-h"><span>📖 ${esc(_rlab)}</span><button type="button" class="disc-ref-x" data-act="discRefTog" data-id="${esc(rkey)}">✕</button></div><div class="disc-ref-b prose lookup">${prose2(d.content)}</div></aside>`:'';
  const refBtn=((d.content||'').trim()&&!refOn)?`<button type="button" class="disc-ref-open" data-act="discRefTog" data-id="${esc(rkey)}">📖 ${t('refShow')}</button>`:'';
  return `<details class="disc sub-fold" open data-disc-di="${di}" data-disc-lid="${l.id}"><summary>💬 ${t('discTitle')}${bt?('（'+esc(bt)+'）'):''}</summary><div class="disc-split${refOn?'':' noref'}">${refTxt}<div class="disc-body">${refBtn}<ol class="disc-qs">${discQs.map((q,qi)=>{const key=di+'_'+qi;const note=fb[key];const a=ans[key]!=null?ans[key]:'';return `<li><div class="disc-q lookup">${prose2(q)}</div>${answerable?`<textarea class="disc-ans" data-k="${key}" data-lid="${l.id}" rows="2" placeholder="${esc(t('discPh'))}" oninput="H.discDraft&&H.discDraft('${l.id}')">${esc(a)}</textarea>`:(a?`<div class="disc-myans">${esc(a)}</div>`:'')}${stuOrigHtml(doc,key,a)/* STUORIG_V1534 */}${note?fbFixNote(note,a,t('sentFb')):''}</li>`;}).join('')}</ol>${answerable?`<div class="disc-submit" style="margin-top:10px">${(blockDone&&doc.status==='submitted')?`<div class="notice">📨 ${t('discSubmitted')}</div>`:''}${(blockDone&&doc.status==='reviewed')?`<div class="notice">✅ ${t('discReviewed')}</div>`:''}${(blockDone&&doc.submitted_at)?`<div class="hint" style="text-align:center;margin-top:4px">🕒 ${t('submittedAt')}：${fmtDT(doc.submitted_at)}</div>`:''}${(blockDone&&doc.status==='reviewed'&&doc.overall)?`<div class="card fb-overall" style="margin:6px 0"><b>${t('discOverall')}</b><div style="margin-top:4px">${esc(doc.overall)}</div></div>`:''}${(blockDone&&doc.status==='submitted')?`<button class="btn btn-sm" style="width:100%;margin-bottom:8px" data-act="recallDisc" data-id="${l.id}">${t('discRecall')}</button>`:''}<button class="btn btn-accent" style="width:100%;padding:11px" data-act="submitDisc" data-id="${l.id}::${di}">${blockDone?t('discResubmit'):t('discSubmit')}</button><div class="hint disc-draft-hint" data-lid="${l.id}" style="text-align:center;margin-top:2px;color:var(--teal,#1E4C86)"></div></div>`:''}</div></div></details>`;}
function dialoguesHtml(l,opts){return lessonDialogues(l).map((d,di)=>dialogueBlockHtml(l,di,opts)+discSectionHtml(l,di,opts)+vocabSectionHtml(l,di,opts)).join('');}
function reconcileLayout(l){const ds=lessonDialogues(l);const nd=ds.length,ng=(l.grammar_points||[]).length;const hasQ=i=>!!(ds[i]&&(ds[i].discussion||'').split('\n').some(s=>s.trim()));const hasV=i=>!!(ds[i]&&parseVocab(ds[i].vocabulary).length);const saved=Array.isArray(l.layout)?l.layout:[];
  const out=[],sd=new Set(),sg=new Set(),sq=new Set(),sv=new Set();
  saved.forEach(e=>{if(!e)return;if(e.t==='d'&&e.i<nd&&!sd.has(e.i)){out.push({t:'d',i:e.i});sd.add(e.i);}else if(e.t==='v'&&e.i<nd&&hasV(e.i)&&!sv.has(e.i)){out.push({t:'v',i:e.i});sv.add(e.i);}else if(e.t==='g'&&e.i<ng&&!sg.has(e.i)){out.push({t:'g',i:e.i});sg.add(e.i);}else if(e.t==='q'&&e.i<nd&&hasQ(e.i)&&!sq.has(e.i)){out.push({t:'q',i:e.i});sq.add(e.i);}});
  for(let i=0;i<nd;i++)if(!sd.has(i))out.push({t:'d',i});
  for(let i=0;i<ng;i++)if(!sg.has(i))out.push({t:'g',i});
  for(let i=0;i<nd;i++){if(hasQ(i)&&!sq.has(i)){const dp=out.findIndex(e=>e.t==='d'&&e.i===i);if(dp>=0)out.splice(dp+1,0,{t:'q',i});else out.push({t:'q',i});}}
  for(let i=0;i<nd;i++){if(hasV(i)&&!sv.has(i)){const pos=out.findIndex(e=>e.t==='d'&&e.i===i);if(pos>=0)out.splice(pos+1,0,{t:'v',i});else out.push({t:'v',i});}}
  return out;}
/* ACTDO_V746 課室活動本來只是一整塊唯讀的字。老師想讓它變成「可作可無」的小作業：
   學生想練就在下面打字，不想寫也完全沒關係——沒有期限、不算成績、不會催、
   不會出現在「還沒交作業」裡。寫了才送，老師那邊會另外收在「選作」的清單。
   內容一樣是顯示的時候才排版，資料庫裡的原文沒有動。 */
function actParse(txt){
  const raw=String(txt||'').replace(/\r/g,'').split('\n');
  const items=[];let cur=null;
  const HEAD=/^\s*((?:[IVXivx]{1,5}|[0-9０-９]{1,2})[.、,]|[（(][一二三四五六七八九十0-9]+[）)])\s*(.*)$/;
  raw.forEach(ln=>{
    const t=ln.replace(/\s+$/,'');
    if(!t.trim()){if(cur)cur.lines.push('');return;}
    const m=t.match(HEAD);
    if(m&&(m[2]||'').trim()){items.push(cur={no:m[1].replace(/[.、,（()）]/g,''),title:m[2].trim(),lines:[]});return;}
    if(!cur)items.push(cur={no:'',title:'',lines:[]});
    cur.lines.push(t.trim());
  });
  return items.filter(x=>x.title||x.lines.some(l=>l));
}
function actLineHtml(ln){
  const t=String(ln||'').trim();
  if(!t)return '';
  const m=t.match(/^([【\[][^】\]]{1,18}[】\]])\s*(.*)$/);
  if(m)return '<div class="al"><b>'+esc(m[1])+'</b> '+esc(m[2])+'</div>';
  return '<div class="al al-p">'+esc(t)+'</div>';
}
function actDocOf(lid,i){return (S.acts||[]).find(x=>x&&x.act_lesson===lid&&Number(x.act_index)===Number(i))||null;}
function actCardHtml(l,a,i){
  const lid=l.id;const doc=actDocOf(lid,i);
  const sent=!!(doc&&doc.status==='submitted');
  const val=String((doc&&doc.text)||'');
  const canDo=(!S.preview||S.tryMode);
  const box=canDo?(
     '<details class="act-do"'+(val?' open':'')+'><summary>✍️ '
     +esc(LT({zh:'想練習的話可以寫在這裡（選填）',cn:'想练习的话可以写在这里（选填）',
              en:'Want to try? Write here (optional)',vi:'Muốn luyện thì viết ở đây (không bắt buộc)'}))+'</summary>'
     +'<textarea class="act-ta" id="act-ta-'+esc(lid)+'-'+i+'" rows="4" placeholder="'
     +esc(LT({zh:'不寫也沒關係，這一區不算成績。',cn:'不写也没关系，这一区不算成绩。',
              en:'Skipping is fine — this is not graded.',vi:'Không viết cũng không sao — phần này không tính điểm.'}))
     +'" oninput="H.actDraft(\''+esc(lid)+'\','+i+')">'+esc(val)+'</textarea>'
     +'<div class="act-f"><span class="act-st" id="act-st-'+esc(lid)+'-'+i+'">'
     +(sent?('✓ '+esc(LT({zh:'已送給老師看',cn:'已送给老师看',en:'Sent to teacher',vi:'Đã gửi cho giáo viên'}))):'')+'</span>'
     +'<button class="btn btn-sm btn-accent" data-act="actSubmit" data-id="'+esc(lid)+'::'+i+'">📤 '
     +esc(LT({zh:'送給老師看',cn:'送给老师看',en:'Send to teacher',vi:'Gửi cho giáo viên'}))+'</button></div></details>'):'';
  return '<div class="act-card">'
    +'<div class="act-h">'+(a.no?('<span class="act-no">'+esc(a.no)+'</span>'):'')
    +'<b>'+esc(a.title||LT({zh:'活動',cn:'活动',en:'Activity',vi:'Hoạt động'}))+'</b></div>'
    +'<div class="act-b">'+a.lines.map(actLineHtml).join('')+'</div>'+box+'</div>';
}
function actBlockHtml(l){
  const items=actParse(l&&l.activities);
  if(!items.length)return '';
  return '<div class="lesson-block">'
    +'<div class="act-tip">'+esc(LT({zh:'這一區是課本最後的課室活動。想練就寫，不想寫也沒關係——不算成績、沒有期限。',
        cn:'这一区是课本最后的课室活动。想练就写，不想写也没关系——不算成绩、没有期限。',
        en:'Classroom activities from the book. Try them if you like — not graded, no deadline.',
        vi:'Hoạt động trên lớp trong sách. Muốn thử thì làm — không tính điểm, không hạn nộp.'}))+'</div>'
    +items.map((a,i)=>actCardHtml(l,a,i)).join('')+'</div>';
}
/* ACT_CULT_V44 課室活動與文化不再擠在課文裡，變成語法後面獨立的兩區 */
/* WARMUP_V1617 課前活動：排在課文前面的暖身問題（一行一題），只看不用交 */
function warmSecHtml(sec,l){
  const qs=String((l&&l.warmup)||'').split('\n').map(x=>x.trim().replace(/^\d+\s*[.、）)．]\s*/,'')).filter(Boolean);
  if(!qs.length)return '';
  const h='<div class="lesson-block"><ol class="warm-ol">'+qs.map(q=>'<li class="lookup">'+esc(q)+'</li>').join('')+'</ol></div>';
  return sec([{k:'w',n:0,h:h}],'🔥',LT({zh:'課前活動',cn:'课前活动',en:'Warm-up',vi:'Khởi động'}),l.id+'::warm',true);}
function actCultParts(l){
  const out=[];
  const a=String((l&&l.activities)||'').trim();
  const c=String((l&&l.culture)||'').trim();
  if(a)out.push({key:'act',ic:'🗣',lab:LT({zh:'課室活動',cn:'课室活动',en:'Classroom Activities',vi:'Hoạt động trên lớp'}),h:
    (actBlockHtml(l)||`<div class="lesson-block"><div class="prose">${esc(a).replace(/\n/g,'<br>')}</div></div>`)});
  if(c)out.push({key:'cult',ic:'🏮',lab:LT({zh:'文化',cn:'文化',en:'Bits of Chinese Culture',vi:'Văn hoá'}),h:
    `<div class="lesson-block"><div class="prose">${esc(c).replace(/\n/g,'<br>')}</div></div>`});
  return out;
}
function grammarSectionHtml(l,gi,qsAll,opts,num){const g=(l.grammar_points||[])[gi];if(!g)return '';
  const qs=qsAll.filter(q=>q.gp_index===gi);let prac='';
  if(qs.length)prac=exBlocksHtml(qs);
  const answerable=qs.filter(q=>!isRefItem(q)).length;
  if(answerable){const sendLab=gpLab('psubmit');prac+=`<div class="gp-submit-row" style="margin-top:10px;border-top:1px dashed var(--line);padding-top:10px;text-align:right"><button class="btn btn-accent btn-sm" data-act="submitGprac" data-id="${l.id}::${gi}">${sendLab}</button></div>`;}
  return `<div class="lesson-block">${gpFold(g,gi,prac,num,answerable)}</div>`;}
function handoutHtml(l){
  if(!l||!l.handout_url)return '';
  const u=l.handout_url,nm=esc(l.handout_name||'PDF');
  const isPdf=/\.pdf($|\?)/i.test(u)||/pdf/i.test(l.handout_name||'');
  const viewer=isPdf?`<div class="handout-frame"><iframe src="${esc(u)}#toolbar=1&navpanes=0&view=FitH" loading="lazy" title="${nm}"></iframe></div>`:`<div class="handout-file">📎 ${nm}</div>`;
  return `<details class="disc handout-block" style="margin-bottom:12px"><summary style="font-weight:600">📄 ${t('handout')}${l.handout_name?'：'+nm:''}</summary><div style="margin-top:10px">${viewer}</div></details>`;
}
/* ===== PDF 講義標註（PDF.js） ===== */
let PDFJS_LOADING=null,ANNOT=null,ANNOT_SAVE={};
function loadPdfJs(){if(window.pdfjsLib)return Promise.resolve();if(PDFJS_LOADING)return PDFJS_LOADING;
  PDFJS_LOADING=new Promise((res,rej)=>{const s=document.createElement('script');s.src='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.min.js';s.onload=()=>{try{pdfjsLib.GlobalWorkerOptions.workerSrc='https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/pdf.worker.min.js';}catch(_){}res();};s.onerror=()=>rej(new Error('pdfjs'));document.head.appendChild(s);});
  return PDFJS_LOADING;}
function hexA(h,a){h=(h||'#16202E').replace('#','');if(h.length===3)h=h.split('').map(c=>c+c).join('');const n=parseInt(h,16)||0;return 'rgba('+((n>>16)&255)+','+((n>>8)&255)+','+(n&255)+','+a+')';}
function handoutLessonById(lid){return (S.lessons||[]).find(x=>x.id===lid)||(S.prons||[]).find(x=>x.id===lid)||null;}
function annotDocOf(lid,page){return (S.annots||[]).find(x=>x.annot_lesson===lid&&x.annot_page===page)||null;}
function scheduleSave(lid,page,cv){const k=lid+'::'+page;clearTimeout(ANNOT_SAVE[k]);const st=document.getElementById('annot-st-'+lid);if(st)st.textContent='儲存中…';ANNOT_SAVE[k]=setTimeout(()=>saveAnnot(lid,page,cv),800);}
async function saveAnnot(lid,page,cv){if(S.preview)return;const st=document.getElementById('annot-st-'+lid);try{const png=cv.toDataURL('image/png');const ex=annotDocOf(lid,page);if(ex&&ex.id){await DB.update('results',ex.id,{png:png,updated_at:new Date().toISOString()});ex.png=png;}else{const doc=await DB.insert('results',{kind:'annot',annot_lesson:lid,annot_page:page,png:png,uid:myUid(),student_id:S.me.id,updated_at:new Date().toISOString()});(S.annots=S.annots||[]).push(doc);}if(st)st.textContent='已儲存 ✓';}catch(e){if(st)st.textContent='儲存失敗（稍後再試）';}}
function attachInk(cv,lid,page){const ctx=cv.getContext('2d');let drawing=false,last=null;cv.style.touchAction='none';
  const pos=e=>{const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)*(cv.width/r.width),y:(e.clientY-r.top)*(cv.height/r.height)};};
  function line(a,b){const tool=(ANNOT&&ANNOT.tool)||'pen',col=(ANNOT&&ANNOT.color)||'#e0245e';ctx.globalCompositeOperation=tool==='erase'?'destination-out':'source-over';if(tool==='hl'){ctx.strokeStyle=hexA(col,0.32);ctx.lineWidth=16;}else if(tool==='erase'){ctx.strokeStyle='rgba(0,0,0,1)';ctx.lineWidth=24;}else{ctx.strokeStyle=col;ctx.lineWidth=2.6;}ctx.lineCap='round';ctx.lineJoin='round';ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.stroke();}
  cv.addEventListener('pointerdown',e=>{e.preventDefault();drawing=true;last=pos(e);line(last,last);try{cv.setPointerCapture(e.pointerId);}catch(_){}});
  cv.addEventListener('pointermove',e=>{if(!drawing)return;e.preventDefault();const p=pos(e);line(last,p);last=p;});
  cv.addEventListener('pointerup',()=>{if(!drawing)return;drawing=false;scheduleSave(lid,page,cv);});
  cv.addEventListener('pointercancel',()=>{if(drawing){drawing=false;scheduleSave(lid,page,cv);}});}
async function openAnnotator(lid){const l=handoutLessonById(lid);if(!l||!l.handout_url)return;const host=document.getElementById('annot-'+lid);if(!host||host.dataset.open==='1')return;host.dataset.open='1';host.innerHTML='<div class="hint" style="padding:10px">'+LT({zh:'載入講義中…',cn:'载入讲义中…',en:'Loading handout…',vi:'Đang tải tài liệu…'})+'</div>';
  try{await loadPdfJs();}catch(e){host.innerHTML='<div class="hint" style="padding:10px">'+LT({zh:'PDF 工具載入失敗，請檢查網路後再試。',cn:'PDF 工具载入失败，请检查网络后再试。',en:'The PDF tool failed to load. Please check your connection and try again.',vi:'Không tải được công cụ PDF. Vui lòng kiểm tra mạng rồi thử lại.'})+'</div>';host.dataset.open='';return;}
  ANNOT={lid,tool:'pen',color:'#e0245e'};const colors=['#e0245e','#1d6fb8','#1a7f37','#7C3AED','#222'];
  const tb=`<div class="annot-tb"><button type="button" class="annot-tool on" data-act="annotTool" data-id="pen">✏️ ${LT({zh:'筆',cn:'笔',en:'Pen',vi:'Bút'})}</button><button type="button" class="annot-tool" data-act="annotTool" data-id="hl">🖍 ${LT({zh:'螢光',cn:'荧光',en:'Highlight',vi:'Bút dạ quang'})}</button><button type="button" class="annot-tool" data-act="annotTool" data-id="erase">🧽 ${LT({zh:'擦',cn:'擦',en:'Erase',vi:'Tẩy'})}</button><span class="annot-colors">${colors.map((c,i)=>`<button type="button" class="annot-color${i===0?' on':''}" style="background:${c}" data-act="annotColor" data-id="${c}"></button>`).join('')}</span><span class="grow"></span><span class="hint" id="annot-st-${lid}">${LT({zh:'會自動儲存',cn:'会自动保存',en:'Saves automatically',vi:'Tự động lưu'})}</span><button type="button" class="btn btn-sm" data-act="annotClose" data-id="${lid}">${LT({zh:'完成',cn:'完成',en:'Done',vi:'Xong'})}</button></div>`;
  host.innerHTML=tb+`<div class="annot-pages" id="annot-pages-${lid}"></div>`;const cont=document.getElementById('annot-pages-'+lid);
  let pdf;try{pdf=await pdfjsLib.getDocument(l.handout_url).promise;}catch(e){host.innerHTML=tb+'<div class="hint" style="padding:10px">'+LT({zh:'目前無法在這份 PDF 上直接畫記（檔案存取設定尚未開啟）。你可以按上面「⬇ 下載」存到裝置後再標註，或改用「📝 我的筆記」。',cn:'目前无法在这份 PDF 上直接画记（档案存取设定尚未开启）。你可以按上面「⬇ 下载」存到装置后再标注，或改用「📝 我的笔记」。',en:'Drawing directly on this PDF is not available (file access is not enabled). Use “⬇ Download” above and annotate it on your device, or use “📝 My notes”.',vi:'Hiện chưa vẽ trực tiếp lên PDF này được (chưa bật quyền truy cập tệp). Bạn có thể bấm “⬇ Tải xuống” ở trên rồi ghi chú trên máy, hoặc dùng “📝 Ghi chú của tôi”.'})+'</div>';return;}
  const maxW=Math.min((cont.clientWidth||700),900);
  for(let i=1;i<=pdf.numPages;i++){let page;try{page=await pdf.getPage(i);}catch(_){continue;}
    const s=maxW/page.getViewport({scale:1}).width,vp=page.getViewport({scale:s});
    const pg=document.createElement('div');pg.className='annot-page';pg.style.width=vp.width+'px';pg.style.height=vp.height+'px';
    const base=document.createElement('canvas');base.width=vp.width;base.height=vp.height;base.className='annot-base';
    const ink=document.createElement('canvas');ink.width=vp.width;ink.height=vp.height;ink.className='annot-ink';
    pg.appendChild(base);pg.appendChild(ink);cont.appendChild(pg);
    try{await page.render({canvasContext:base.getContext('2d'),viewport:vp}).promise;}catch(_){}
    attachInk(ink,lid,i);
    const saved=annotDocOf(lid,i);if(saved&&saved.png){const im=new Image();im.onload=()=>{try{ink.getContext('2d').drawImage(im,0,0,ink.width,ink.height);}catch(_){}};im.src=saved.png;}}}
function closeAnnotator(lid){const host=document.getElementById('annot-'+lid);if(host){host.innerHTML='';host.dataset.open='';}ANNOT=null;}
function resourcesHtml(l){const rs=Array.isArray(l.resources)?l.resources:[];if(!rs.length)return '';
  const item=r=>{const s=((r.type||'')+' '+(r.name||'')).toLowerCase(),url=esc(r.url);
    if(/image|png|jpg|jpeg|gif|webp|heic/.test(s))return `<a href="${url}" target="_blank" rel="noopener" style="display:block"><img src="${url}" alt="${esc(r.name||'')}" loading="lazy" style="max-width:100%;border-radius:10px;border:1px solid var(--line)"></a>`;
    if(/audio|mp3|wav|m4a|ogg|aac/.test(s))return `<div><div style="font-size:14px;margin-bottom:4px">🎵 ${esc(r.name||'')}</div><audio controls preload="none" src="${url}" style="width:100%"></audio></div>`;
    const ic=/pdf/.test(s)?'📄':/video|mp4|mov|webm|mkv/.test(s)?'🎬':/word|\.docx?|msword/.test(s)?'📝':/sheet|excel|\.xlsx?|\.csv/.test(s)?'📊':/powerpoint|\.pptx?/.test(s)?'📽':/zip|rar|7z/.test(s)?'🗜':'📎';
    return `<a href="${url}" target="_blank" rel="noopener" class="btn" style="justify-content:flex-start;text-align:left;word-break:break-all">${ic} ${esc(r.name||'檔案')}</a>`;};
  return `<details class="disc" open style="margin-bottom:12px"><summary>📎 ${t('resTitle')}（${rs.length}）</summary><div style="display:flex;flex-direction:column;gap:10px;margin-top:8px">${rs.map(item).join('')}</div></details>`;}
function clPh(){return {zh:'在這裡寫白話翻譯…',cn:'在这里写白话翻译…',en:'Write your translation here…',vi:'Viết bản dịch của bạn…'}[S.lang]||'在這裡寫白話翻譯…';}
function clSecLabel(){return {zh:'📜 文言文（逐句寫白話翻譯）',cn:'📜 文言文（逐句写白话翻译）',en:'📜 Classical Chinese — translate each line',vi:'📜 Văn ngôn — dịch từng câu'}[S.lang]||'📜 文言文';}
function clLinesOfS(l){
  if(l&&Array.isArray(l.cl_lines)&&l.cl_lines.length)return l.cl_lines;
  const d=lessonDialogues(l)[0]||{};
  const os=(d.discussion||'').split('\n');const ns=(d.cl_notes||'').split('\n');
  const out=[];for(let i=0;i<os.length;i++){const o=(os[i]||'').trim();if(!o)continue;out.push({orig:o,note:(ns[i]||'').trim(),ref:''});}
  return out;}
/* CLASSIC_V766 文言文一句一塊：原文 → 老師的注釋 → 兩個欄位。
   ✍️ 我的筆記＝上課隨手寫的，隨時自動存，交了作業也還能改（筆記不是作業）。
   翻譯＝作業，要按送出，送出以後就鎖住等老師改。
   參考翻譯照老師設定的時機才出現（預設交出來以後）。 */
/* SLIDES_V789 上課投影片：老師開著才出現 */
function slidePages(l){const p=l&&l.slides&&l.slides.pages;return Array.isArray(p)?p:[];}
function slidesHtml(l){
  if(!(l&&l.slides_open&&slidePages(l).length))return '';
  const L=(o)=>(typeof wbL==='function'?wbL(o):o.zh);
  return '<div class="sld-box" id="sld-'+esc(l.id)+'" data-sld="'+esc(l.id)+'"'
    +' data-pages="'+esc(JSON.stringify(slidePages(l)))+'"'
    +' oncontextmenu="return false">'
    +'<div class="sld-bar"><b>🖥 '+esc(L({zh:'上課投影片',cn:'上课投影片',en:'Class slides',vi:'Slide bài giảng'}))+'</b>'
    +'<span class="sld-live">'+esc(L({zh:'放送中',cn:'放送中',en:'LIVE',vi:'ĐANG CHIẾU'}))+'</span>'
    +'<span class="sld-grow"></span>'
    +'<button class="sld-btn sld-sync" data-sldact="sync" hidden>↩ '
    +esc(L({zh:'跟上老師',cn:'跟上老师',en:'Follow teacher',vi:'Theo giáo viên'}))+'</button>'
    +'<button class="sld-btn" data-sldact="prev" disabled>‹</button>'
    +'<span class="sld-pg">–</span>'
    +'<button class="sld-btn" data-sldact="next" disabled>›</button></div>'
    +'<div class="sld-stage"><div class="sld-load">'+esc(L({zh:'投影片載入中…',cn:'投影片加载中…',en:'Loading slides…',vi:'Đang tải slide…'}))+'</div></div>'
    +'<div class="sld-note">'+esc(L({
        zh:'這是上課用的畫面，下課老師關掉就看不到了，沒辦法下載或保存。',
        cn:'这是上课用的画面，下课老师关掉就看不到了，没办法下载或保存。',
        en:'For class only — it disappears when your teacher ends the session. No download.',
        vi:'Chỉ dùng trong giờ học — sẽ biến mất khi giáo viên kết thúc. Không tải về được.'}))+'</div></div>';
}
function slidesWm(){
  /* SLDWM_V919 名字＋日期蓋滿整張，另外再壓一個超大的名字。 */
  const who=String((S.me&&S.me.name)||'').trim();
  const day=new Date().toLocaleDateString('zh-TW');
  const t=(who?who+'\u3000':'')+day;
  let rows='';
  for(let i=0;i<11;i++){
    let cells='';
    for(let j=0;j<4;j++)cells+='<span>'+esc(t)+'</span>';
    rows+='<div class="sld-wr'+(i%2?' odd':'')+'">'+cells+'</div>';
  }
  return '<div class="sld-wm" aria-hidden="true">'+rows+'</div>'
    +'<div class="sld-wm-big" aria-hidden="true">'+esc(who||day)+'</div>';
}
function slidesMount(box){
  if(box.dataset.slReady==='1')return;box.dataset.slReady='1';
  let pages=[];try{pages=JSON.parse(box.dataset.pages||'[]');}catch(e){pages=[];}
  const stage=box.querySelector('.sld-stage');
  const pg=box.querySelector('.sld-pg');
  const bp=box.querySelector('[data-sldact="prev"]');
  const bn=box.querySelector('[data-sldact="next"]');
  const bs=box.querySelector('[data-sldact="sync"]');
  if(!pages.length){stage.innerHTML='<div class="sld-load">'+LT({zh:'這一課還沒有投影片',cn:'这一课还没有投影片',en:'No slides for this lesson yet',vi:'Bài này chưa có slide'})+'</div>';return;}
  let cur=0,teach=0,follow=true;
  const pre=(i)=>{if(i<0||i>=pages.length)return;const im=new Image();im.src=pages[i];};
  const draw=()=>{
    stage.innerHTML='<img class="sld-img" alt="" draggable="false" src="'+esc(pages[cur])+'">'+slidesWm();
    pg.textContent=(cur+1)+' / '+pages.length;
    bp.disabled=(cur<=0);bn.disabled=(cur>=pages.length-1);
    if(bs)bs.hidden=follow;
    pre(cur+1);pre(cur-1);
  };
  const off=()=>{follow=false;};
  bp.onclick=()=>{if(cur>0){cur--;off();draw();}};
  bn.onclick=()=>{if(cur<pages.length-1){cur++;off();draw();}};
  if(bs)bs.onclick=()=>{follow=true;cur=Math.min(pages.length-1,Math.max(0,teach));draw();};
  /* 老師翻頁的時候由 initSlides 呼叫 */
  box.__slGo=(n)=>{
    teach=Math.min(pages.length-1,Math.max(0,(Number(n)||1)-1));
    if(!follow){if(bs)bs.hidden=false;return;}
    if(teach!==cur){cur=teach;draw();}
  };
  draw();
}
let SLD_SUB={};
function slidesBoxFor(lid,pages){
  /* 老師上課中途才開投影片：直接把框補進這一課的最上面 */
  const host=document.querySelector('#ls-'+CSS.escape(lid)+' .ls-text')||document.getElementById('ls-'+lid);
  if(!host||document.getElementById('sld-'+lid))return;
  const l=(S.lessons||[]).find(x=>x.id===lid);
  if(l){l.slides=Object.assign({},l.slides||{},{pages});l.slides_open=true;}
  const tmp=document.createElement('div');
  tmp.innerHTML=slidesHtml(l||{id:lid,slides:{pages},slides_open:true});
  const box=tmp.firstElementChild;if(!box)return;
  host.insertBefore(box,host.firstChild);
  slidesMount(box);
  try{box.scrollIntoView({behavior:'smooth',block:'nearest'});}catch(e){}
}
function initSlides(){
  document.querySelectorAll('.sld-box').forEach(slidesMount);
  if(!(window.firebase&&firebase.firestore))return;
  document.querySelectorAll('[id^="ls-"]').forEach(host=>{
    const lid=host.id.slice(3);if(!lid||SLD_SUB[lid])return;
    try{
      SLD_SUB[lid]=firebase.firestore().collection('lessons').doc(lid).onSnapshot(sn=>{
        /* 這一課已經不在畫面上了就收掉監聽 */
        if(!document.getElementById('ls-'+lid)){
          try{SLD_SUB[lid]();}catch(_){}
          delete SLD_SUB[lid];return;
        }
        const d=sn.data()||{};
        const pages=(d.slides&&Array.isArray(d.slides.pages))?d.slides.pages:[];
        const on=!!d.slides_open&&pages.length>0;
        const el=document.getElementById('sld-'+lid);
        if(on&&!el)slidesBoxFor(lid,pages);
        const box2=document.getElementById('sld-'+lid);
        if(on&&box2&&box2.__slGo&&d.slides_page)box2.__slGo(d.slides_page);
        if(!on&&el){
          el.remove();
          const l=(S.lessons||[]).find(x=>x.id===lid);if(l)l.slides_open=false;
        }
      },()=>{});
    }catch(e){}
  });
}
/* 注釋斷行：一條一行，詞頭粗體。只動排版，不動字。 */
function clGlossParts(t){
  const src=String(t||'').replace(/\r/g,'');
  const out=[];
  for(const line of src.split('\n')){
    const ln=line.trim();if(!ln)continue;
    const ch=[...ln];let buf='',par=0;
    for(let i=0;i<ch.length;i++){
      buf+=ch[i];
      if(ch[i]==='（'||ch[i]==='(')par++;
      else if(ch[i]==='）'||ch[i]===')')par=Math.max(0,par-1);
      /* 括號裡的分號不算斷句：「為女（為 wèi；女 rǔ）：替你。」是一條 */
      else if(!par&&(ch[i]==='。'||ch[i]==='；')){
        const rest=ch.slice(i+1).join('').trim();
        if(!rest)break;
        /* 判斷「後面是不是新的一條」時，先把括號內容拿掉，
           免得（為 wèi；女 rǔ）裡的分號擋住後面的冒號 */
        const probe=rest.replace(/（[^）]*）/g,'').replace(/\([^)]*\)/g,'');
        if(/^[^。；！？\n]{1,24}：/.test(probe)){out.push(buf.trim());buf='';}
      }
    }
    if(buf.trim())out.push(buf.trim());
  }
  return out;
}
/* CLRD_V792 從注釋裡抽出「這一課怎麼讀」。
   認得三種寫法：亟（jí）／年少時（少 shào）／讀音：行 xíng・便 biàn。
   字數跟音節數對得上才收，對不上就不猜。 */
function clReadings(t){
  const map={};
  const put=(chars,syls)=>{
    const cs=[...String(chars||'')].filter(c=>/[\u3400-\u9fff]/.test(c));
    const ss=String(syls||'').trim().split(/\s+/).filter(Boolean);
    if(!cs.length||cs.length!==ss.length)return;
    cs.forEach((c,i)=>{map[c]=ss[i];});
  };
  clGlossParts(t).forEach(it=>{
    const m=it.match(/^([^：]{1,24})：([\s\S]*)$/);if(!m)return;
    const head=m[1],body=m[2];
    if(/^讀音$/.test(head)){
      body.split(/[・、；;,，]/).forEach(seg=>{
        const g=seg.trim().match(/^([\u3400-\u9fff]+)\s+([A-Za-zÀ-ÿǖǘǚǜāáǎàēéěèīíǐìōóǒòūúǔùńňǹ\s]+?)(?:（[^）]*）)?[。\s]*$/);
        if(g)put(g[1],g[2]);});
      return;
    }
    const p=head.match(/^([\u3400-\u9fff「」『』]+)（([^）]+)）$/);if(!p)return;
    const word=p[1].replace(/[「」『』]/g,''),inner=p[2].trim();
    /* 一個括號裡可以放好幾組：（為 wèi；女 rǔ） */
    if(/[；;・]/.test(inner)){
      inner.split(/[；;・]/).forEach(seg=>{
        const g=seg.trim().match(/^([\u3400-\u9fff]+)\s+(.+)$/);if(g)put(g[1],g[2]);});
      return;
    }
    const q=inner.match(/^([\u3400-\u9fff]+)\s+(.+)$/);
    if(q)put(q[1],q[2]); else put(word,inner);
  });
  return map;
}
/* CLGL_V798 注釋裡的「詞：解釋」抽成對照表，點字的時候優先用它 */
function clGlossMap(t){
  const map={};
  clGlossParts(t).forEach(it=>{
    const m=it.match(/^([^：]{1,24})：([\s\S]*)$/);if(!m)return;
    const head=String(m[1]).replace(/（[^）]*）/g,'').replace(/[「」『』]/g,'').trim();
    const body=String(m[2]).trim();
    if(!head||!body)return;
    if(/^讀音$/.test(head))return;
    if(!/[\u3400-\u9fff]/.test(head))return;
    if(!map[head])map[head]=body;
  });
  return map;
}
/* CLSENT_V1618 Quinn 選「1 加 2」：一段太長，學生上下滑追不到。
   ① 一句一列：原文照「。！？；」斷成一句一句，每一句底下只放這一句用到的註解（收起來，要看再點）。
   ② 點詞看註解：有註解的詞畫底線，點一下就跳出解釋。
   翻譯、筆記還是一段一格（作答的 key 不變，以前寫的不會不見）。 */
function clSplitSents(t){
  const s=String(t||'').replace(/\r/g,'').trim();if(!s)return [];
  const out=[];let buf='',q=0;const ch=[...s];
  for(let i=0;i<ch.length;i++){const c=ch[i];buf+=c;
    if(c==='「'||c==='『'||c==='“')q++;else if(c==='」'||c==='』'||c==='”')q=Math.max(0,q-1);
    if(/[。！？；!?]/.test(c)){
      /* 後面緊接著的收引號也算這一句 */
      while(i+1<ch.length&&/[」』”）)]/.test(ch[i+1])){i++;buf+=ch[i];if(/[」』”]/.test(ch[i]))q=Math.max(0,q-1);}
      if(buf.trim()){out.push(buf.trim());buf='';}}}
  if(buf.trim())out.push(buf.trim());
  /* 太短的（例如「曰：」）併到下一句 */
  const res=[];out.forEach(x=>{if(res.length&&[...res[res.length-1]].length<=4)res[res.length-1]+=x;else res.push(x);});
  return res;}
function clGlossHead(it){const m=String(it).match(/^([^：]{1,60})：([\s\S]*)$/);if(!m)return null;
  const head=String(m[1]).replace(/（[^）]*）/g,'').replace(/[「」『』]/g,'').trim();
  const py=(String(m[1]).match(/（([^）]*)）/)||[])[1]||'';
  return head&&/[\u3400-\u9fff]/.test(head)?{head,py,body:String(m[2]).trim()}:null;}
function clGlossHtmlParts(parts){
  if(!parts.length)return '';
  const rows=parts.map(it=>{
    const m=it.match(/^([^：]{1,60})：([\s\S]*)$/);
    const head=m?prose2(m[1]).replace(/（([^）]*)）/g,'<span class="cl-gp">（$1）</span>'):'';
    return '<div class="cl-gi">'+(m?('<b class="cl-gh">'+head+'</b>：'+prose2(m[2])):prose2(it))+'</div>';
  }).join('');
  /* CLGFOLD_V1622 Quinn：「收起來注解好了，讓學生點進去就可以看到」 */
  return '<details class="cl-gd"><summary>📖 '+esc(LT({zh:'註解',cn:'注解',en:'Notes',vi:'Chú thích'}))+' '+parts.length+'</summary><div class="cl-gloss lookup"><div class="cl-gl-list">'+rows+'</div></div></details>';}
function clSentsHtml(ln,cx){cx=cx||{};
  const sents=clSplitSents(ln.orig||'');const parts=clGlossParts(ln.note||'');
  if(sents.length<=1)return null;
  const per=sents.map(()=>[]);const gw={};
  parts.forEach(it=>{const g=clGlossHead(it);let k=-1;
    if(g){gw[g.head]={py:g.py,b:g.body};k=sents.findIndex(x=>x.indexOf(g.head)>=0);}
    (per[k>=0?k:sents.length-1]).push(it);});
  const rd=clReadings(ln.note||''),gl=clGlossMap(ln.note||'');
  const attr=(Object.keys(rd).length?(' data-clrd="'+esc(JSON.stringify(rd))+'"'):'')+(Object.keys(gl).length?(' data-clgl="'+esc(JSON.stringify(gl))+'"'):'')
    +(Object.keys(gw).length?(' data-clgw="'+esc(JSON.stringify(gw))+'"'):'');
  /* CLSTR_V1619 Quinn：「翻譯是不是也可以做逐句翻譯」。每一句底下一格翻譯，key＝段_句（0_3_1） */
  /* CLSTR2_V1619 註解下面留兩格：我的筆記（隨時存、不用交）＋這一句的翻譯（作業） */
  const trBox=(i)=>{if(!cx.kb)return '';const k=cx.kb+'_'+i;const a=(cx.ans&&cx.ans[k]!=null)?cx.ans[k]:'';const f=cx.fb&&cx.fb[k];
    const nv=(cx.nts&&cx.nts[k]!=null)?cx.nts[k]:'';const L2=cx.L||(o=>o.zh);
    const nb=cx.canWrite
      ?'<textarea class="cl-note-in cl-st-in" data-k="'+esc(k)+'" data-lid="'+esc(cx.lid)+'" rows="3" placeholder="'+esc(L2({zh:'上課記下來的…',cn:'上课记下来的…',en:'notes from class…',vi:'ghi chú…'}))+'" oninput="H.clNote&&H.clNote(\''+esc(cx.lid)+'\')">'+esc(nv)+'</textarea>'
      :(nv?'<div class="cl-ro">'+esc(nv)+'</div>':'<div class="cl-ro"><span class="hint">—</span></div>');
    const box=cx.answerable
      ?'<textarea class="disc-ans cl-st-in" data-k="'+esc(k)+'" data-lid="'+esc(cx.lid)+'" rows="3" placeholder="'+esc(cx.ph||'')+'" oninput="H.discDraft&&H.discDraft(\''+esc(cx.lid)+'\')">'+esc(a)+'</textarea>'
      :(a?'<div class="disc-myans">'+esc(a)+'</div>':'<div class="cl-ro"><span class="hint">—</span></div>');
    return '<div class="cl-cols cl-st-cols"><div class="cl-col"><div class="cl-col-t">✍️ '+esc(L2({zh:'我的筆記',cn:'我的笔记',en:'My notes',vi:'Ghi chú của tôi'}))+'</div>'+nb+'</div>'
      +'<div class="cl-col"><div class="cl-col-t">📝 '+esc(L2({zh:'翻譯',cn:'翻译',en:'Translation',vi:'Dịch'}))+'</div>'+box+'</div></div>'
      +(f?'<div class="fb-note">💬 '+esc(t('sentFb'))+'：'+esc(fbTxt(f))+'</div>':'');};
  const n0=cx.n0||0;
  return '<div class="cl-sents">'+sents.map((x,i)=>'<div class="cl-sent"><div class="cl-sno">'+(n0+i+1)+'</div><div class="cl-sb"><div class="cl-orig lookup"'+attr+'>'+clNameProse(x)+'</div>'+clGlossHtmlParts(per[i])+trBox(i)+'</div></div>').join('')+'</div>';}
function clGlossHtml(t){
  const parts=clGlossParts(t);
  if(!parts.length)return '';
  const rows=parts.map(it=>{
    const m=it.match(/^([^：]{1,24})：([\s\S]*)$/);
    /* 生詞（拼音）：解釋 —— 括號裡的拼音淡一點，才不會跟生詞搶眼 */
    const head=m?prose2(m[1]).replace(/（([^）]*)）/g,'<span class="cl-gp">（$1）</span>'):'';
    return '<div class="cl-gi">'+(m?('<b class="cl-gh">'+head+'</b>：'+prose2(m[2])):prose2(it))+'</div>';
  }).join('');
  return '<div class="cl-gloss lookup"><span class="cl-gl-ic">📖</span><div class="cl-gl-list">'+rows+'</div></div>';
}
function classicalBodyHtml(l,opts){opts=opts||{};const answerable=!!opts.answerable;const doc=opts.doc||null;
  const fb=(doc&&doc.feedback)||{};const ans=(doc&&doc.answers)||{};const nts=(doc&&doc.notes)||{};
  const lines=clLinesOfS(l);
  if(!lines.length)return '<div class="lesson-block"><div class="hint">'+LT({zh:'（這一課還沒有原文）',cn:'（这一课还没有原文）',en:'(No text for this lesson yet)',vi:'(Bài này chưa có bài khoá)'})+'</div></div>';
  const qs=(Array.isArray(l.cl_qs)?l.cl_qs:[]).filter(x=>x&&x.q);
  const intro=(l.cl_intro||'').trim();
  const topPic=(l.cl_img)?`<div class="cl-pic cl-pic-top"><img src="${esc(l.cl_img)}" alt="" loading="lazy"></div>`:'';
  const introHtml=topPic+(intro?`<div class="lesson-block cl-intro"><div class="lesson-label">📖 ${wbL({zh:'作者・背景',cn:'作者・背景',en:'Background',vi:'Bối cảnh'})}</div><div class="prose lookup" style="white-space:pre-wrap">${prose2(intro)}</div></div>`:'');
  const di=0;
  const done=(doc&&(doc.status==='submitted'||doc.status==='reviewed'));
  const blockDone=!!(doc&&Object.keys(ans).some(k=>String(ans[k]||'').trim()!==''));
  const when=l.cl_ref_when||'after';
  /* NOREF_V1619 Quinn：「參考翻譯不要給學生」。不管後台設定是什麼，學生端一律不顯示參考翻譯 */
  const showRef=false;const showQAns=(when==='always')||(when==='after'&&done);
  const L=(o)=>wbL(o);
  const canWrite=answerable;
  const noteBox=(key)=>{const v=nts[key]!=null?nts[key]:'';
    return `<div class="cl-col"><div class="cl-col-t">✍️ ${L({zh:'我的筆記',cn:'我的笔记',en:'My notes',vi:'Ghi chú của tôi'})}<span class="cl-col-s">${L({zh:'上課寫，隨時存，不用交',cn:'上课写，随时存，不用交',en:'saved as you type',vi:'tự lưu'})}</span></div>`
      +(!canWrite?`<div class="cl-ro">${v?esc(v):'<span class="hint">—</span>'}</div>`
        :`<textarea class="cl-note-in" data-k="${key}" data-lid="${l.id}" rows="2" placeholder="${esc(L({zh:'上課記下來的…',cn:'上课记下来的…',en:'notes from class…',vi:'ghi chú…'}))}" oninput="H.clNote&&H.clNote('${l.id}')">${esc(v)}</textarea>`)+`</div>`;};
  let _sn=0;/* CLSTR2_V1619 句子從 1 一路編號下去 */
  const items=lines.map((ln,qi)=>{const key=di+'_'+qi;const a=ans[key]!=null?ans[key]:'';const tfb=fb[key];
    const ansBox=answerable
      ?`<textarea class="disc-ans" data-k="${key}" data-lid="${l.id}" rows="2" placeholder="${esc(clPh())}" oninput="H.discDraft&&H.discDraft('${l.id}')">${esc(a)}</textarea>`
      :(a?`<div class="disc-myans">${esc(a)}</div>`:`<div class="cl-ro"><span class="hint">—</span></div>`);
    const _ns=clSplitSents(ln.orig||'').length;
    const _sh=clSentsHtml(ln,{kb:key,ans,fb,answerable,canWrite,nts,L,n0:0/* PARANO_V1629 每一段從 1 開始編號 */,lid:l.id,ph:L({zh:'這一句的白話翻譯…',cn:'这一句的白话翻译…',en:'Translate this sentence…',vi:'Dịch câu này…'})});
    _sn+=(_ns>1?_ns:1);
    const _keepNote=!_sh||String(nts[key]||'').trim()!=='';
    /* CLSTR_V1619 逐句翻譯的時候，下面那一格整段翻譯只在以前寫過的時候才留著（不會不見） */
    const _keepPara=!_sh||String(a||'').trim()!=='';
    /* CLPARA_V1621 Quinn：「有幾百個句子，怎麼知道它在哪一段」。
       每一段收成一塊：標題寫「第 N 段」加這一段開頭幾個字，點了才展開這一段的句子。第一段預設打開。 */
    const _pv=[...String(ln.orig||'').replace(/[{}\[\]]/g,'').replace(/\s+/g,'')];/* NOBRACE_V1625 段落預覽拿掉 {人名}[地名] 記號 */const _pvt=_pv.slice(0,18).join('')+(_pv.length>18?'…':'');
    const _paraOpen=(S.clParaOpen&&S.clParaOpen[l.id+'::'+qi]!=null)?S.clParaOpen[l.id+'::'+qi]:(qi===0);
    const _paraH=lines.length>1?`<summary class="cl-ph"><span class="cl-pn2">${LT({zh:'第 '+(qi+1)+' 段',cn:'第 '+(qi+1)+' 段',en:'Paragraph '+(qi+1),vi:'Đoạn '+(qi+1)})}</span><span class="cl-pv">${esc(_pvt)}</span></summary>`:'';
    return (lines.length>1?`<details class="cl-para" id="clp-${esc(l.id)}-${qi}" data-k="${esc(l.id+'::'+qi)}"${_paraOpen?' open':''}>${_paraH}`:'')+`<div class="cl-line${_sh?' cl-line-s':''}">
      ${_sh?'':`<div class="cl-no">${_sn}</div>`}
      ${_sh||`<div class="cl-orig lookup"${(function(){const rd=clReadings(ln.note||'');const gl=clGlossMap(ln.note||'');
        const gw={};clGlossParts(ln.note||'').forEach(it=>{const g=clGlossHead(it);if(g)gw[g.head]={py:g.py,b:g.body};});
        return (Object.keys(rd).length?(' data-clrd="'+esc(JSON.stringify(rd))+'"'):'')
             +(Object.keys(gl).length?(' data-clgl="'+esc(JSON.stringify(gl))+'"'):'')
             +(Object.keys(gw).length?(' data-clgw="'+esc(JSON.stringify(gw))+'"'):'');})()}>${clNameProse(ln.orig||'')}</div>
      ${clGlossHtml(ln.note)}`}
      ${ln.img?`<div class="cl-pic"><img src="${esc(ln.img)}" alt="" loading="lazy"></div>`:''}
      <div class="cl-cols"${(_sh&&!_keepNote&&!_keepPara)?' hidden':''}>
        ${_keepNote?noteBox(key):''}
        ${_keepPara?`<div class="cl-col"><div class="cl-col-t">📝 ${L({zh:'翻譯',cn:'翻译',en:'Translation',vi:'Dịch'})}<span class="cl-col-s">${L({zh:'作業，寫完按下面送出',cn:'作业，写完按下面送出',en:'homework',vi:'bài tập'})}</span></div>${ansBox}</div>`:''}
      </div>
      ${(showRef&&ln.ref)?`<div class="cl-ref-box"><b>${L({zh:'參考翻譯',cn:'参考翻译',en:'Reference',vi:'Bản dịch tham khảo'})}</b>${clNameEsc(ln.ref)}</div>`:''}
      ${tfb?`<div class="fb-note">💬 ${t('sentFb')}：${esc(fbTxt(tfb))}</div>`:''}
    </div>`+(lines.length>1?'</details>':'');}).join('');
  /* NOCLQ_V1622 Quinn：「後面的問題與討論，我不想要給學生現在做」。先一律不給學生看（題目都還留在後台） */
  const qMode='off';void l.cl_qs_mode;
  const qAns=answerable&&qMode==='hw';
  const qHtml=(qs.length&&qMode!=='off')?`<div class="cl-qs"><div class="lesson-label">❓ ${L({zh:'課後問答',cn:'课后问答',en:'Questions',vi:'Câu hỏi'})}${qMode==='view'?`<span class="hint" style="font-weight:400;margin-left:8px">${L({zh:'上課一起討論，不用寫',cn:'上课一起讨论，不用写',en:'for class discussion',vi:'thảo luận trên lớp'})}</span>`:''}</div>`
    +qs.map((q,qi)=>{const key='q_'+qi;const a=ans[key]!=null?ans[key]:'';const tfb=fb[key];
      return `<div class="cl-line"><div class="cl-no">${qi+1}</div><div class="cl-q lookup">${prose2(q.q||'')}</div>
      ${q.img?`<div class="cl-pic"><img src="${esc(q.img)}" alt="" loading="lazy"></div>`:''}
      ${qAns?`<textarea class="disc-ans" data-k="${key}" data-lid="${l.id}" rows="2" placeholder="${esc(clPh())}" oninput="H.discDraft&&H.discDraft('${l.id}')">${esc(a)}</textarea>`
        :(qMode==='view'?'':(a?`<div class="disc-myans">${esc(a)}</div>`:`<div class="cl-ro"><span class="hint">—</span></div>`))}
      ${(showQAns&&q.ans)?`<div class="cl-ref-box"><b>${L({zh:'參考答案',cn:'参考答案',en:'Reference',vi:'Đáp án'})}</b>${esc(q.ans)}</div>`:''}
      ${tfb?`<div class="fb-note">💬 ${t('sentFb')}：${esc(fbTxt(tfb))}</div>`:''}</div>`;}).join('')+`</div>`:'';
  const savedLab=L({zh:'上次儲存',cn:'上次保存',en:'Last saved',vi:'Lưu lần cuối'});
  const saveBtn=`<button class="btn cl-save-btn" style="width:100%;padding:11px" data-act="clSave" data-id="${l.id}">💾 ${L({zh:'儲存進度',cn:'保存进度',en:'Save progress',vi:'Lưu tiến độ'})}</button>`
    +`<div class="hint cl-saved-at" data-lid="${l.id}" style="text-align:center;margin:4px 0 10px">${(doc&&doc.saved_at)?('🕒 '+savedLab+'：'+fmtDT(doc.saved_at)):L({zh:'寫到一半可以先存起來，下次打開就在。',cn:'写到一半可以先存起来，下次打开就在。',en:'Save halfway — it will be here next time.',vi:'Lưu giữa chừng — lần sau vẫn còn.'})}</div>`;
  const footer=answerable?`<div class="disc-submit" style="margin-top:10px">${saveBtn}${(blockDone&&doc.status==='submitted')?`<div class="notice">📨 ${t('discSubmitted')}</div>`:''}${(blockDone&&doc.status==='reviewed')?`<div class="notice">✅ ${t('discReviewed')}</div>`:''}${(blockDone&&doc.submitted_at)?`<div class="hint" style="text-align:center;margin-top:4px">🕒 ${t('submittedAt')}：${fmtDT(doc.submitted_at)}</div>`:''}${(blockDone&&doc.status==='reviewed'&&doc.overall)?`<div class="card fb-overall" style="margin:6px 0"><b>${t('discOverall')}</b><div style="margin-top:4px">${esc(doc.overall)}</div></div>`:''}${(blockDone&&doc.status==='submitted')?`<button class="btn btn-sm" style="width:100%;margin-bottom:8px" data-act="recallDisc" data-id="${l.id}">${t('discRecall')}</button>`:''}<button class="btn btn-accent" style="width:100%;padding:11px" data-act="submitDisc" data-id="${l.id}::${di}">${blockDone?t('discResubmit'):t('discSubmit')}</button><div class="hint disc-draft-hint" data-lid="${l.id}" style="text-align:center;margin-top:2px;color:var(--teal,#1E4C86)"></div></div>`:'';
  return slidesHtml(l)+`<details class="ls-sec noconv" open><summary class="ls-sec-h">${clSecLabel()}</summary><div class="ls-sec-b">${introHtml}<div data-disc-di="${di}" data-disc-lid="${l.id}">${lines.length>1?`<div class="cl-pnav"><span class="cl-pnav-l">${LT({zh:'段落',cn:'段落',en:'Paragraphs',vi:'Đoạn'})}</span>${lines.map((x,qi)=>`<button type="button" class="cl-pchip" data-act="clParaGo" data-id="${esc(l.id)}::${qi}">${qi+1}</button>`).join('')}</div>`:''}${items}${qHtml}${footer}</div></div></details>`;}
function lessonBodyHtml(l,opts){opts=opts||{};if(l.kind==='classical')return classicalBodyHtml(l,opts);
  const _sld=slidesHtml(l);if(_sld)return _sld+lessonBodyHtml2(l,opts);return lessonBodyHtml2(l,opts);}
function lessonBodyHtml2(l,opts){opts=opts||{};const seq=reconcileLayout(l);const qsAll=questionsOf(l.id).filter(q=>q.bank!=='hw');const gps=l.grammar_points||[];
  const numbered=numberedHtml;
  const dlgs=lessonDialogues(l);const isShort=i=>/短文/.test((dlgs[i]&&dlgs[i].title)||'');
  let dgNum=0,sgNum=0;const dlgText=[],shortText=[],dlgGram=[],shortGram=[];
  const nV=i=>parseVocab((dlgs[i]&&dlgs[i].vocabulary)||'').length;
  const nQ=i=>((dlgs[i]&&dlgs[i].discussion)||'').split('\n').map(x=>x.trim()).filter(Boolean).length;
  seq.forEach(e=>{if(e.t==='d'){(isShort(e.i)?shortText:dlgText).push({k:'d',n:0,h:dialogueBlockHtml(l,e.i,opts)});}
    else if(e.t==='v'){(isShort(e.i)?shortText:dlgText).push({k:'v',n:nV(e.i),h:vocabSectionHtml(l,e.i,opts)});}
    else if(e.t==='q'){(isShort(e.i)?shortText:dlgText).push({k:'q',n:nQ(e.i),h:discSectionHtml(l,e.i,opts)});}
    else{const g=gps[e.i]||{};if(g.seg==='短文'){sgNum++;shortGram.push(grammarSectionHtml(l,e.i,qsAll,opts,sgNum));}else{dgNum++;dlgGram.push(grammarSectionHtml(l,e.i,qsAll,opts,dgNum));}}});
  let tail='';
  if(!gps.length){if(l.key_points)tail+=`<div class="lesson-block"><div class="lesson-label">${t('keys')}</div><div class="prose">${esc(l.key_points)}</div></div>`;if(qsAll.length)tail+=`<div class="lesson-block"><div class="lesson-label">${t('practice')}</div><div class="pi-wrap">${numbered(qsAll)}</div></div>`;}
  else{const untag=qsAll.filter(q=>q.gp_index==null);if(untag.length)tail+=`<div class="lesson-block"><div class="lesson-label">${t('practice')}</div><div class="pi-wrap">${numbered(untag)}</div></div>`;}
  const SLAB={dlg:{cn:'对话内容',en:'Dialogue',vi:'Hội thoại'},dlgG:{cn:'对话语法',en:'Dialogue grammar',vi:'Ngữ pháp hội thoại'},sh:{cn:'短文内容',en:'Reading text',vi:'Bài đọc'},shG:{cn:'短文语法',en:'Reading grammar',vi:'Ngữ pháp bài đọc'}};
  const pk=(o,zh)=>o[S.lang]||zh;
  /* 課文／生詞／問題與討論改成分頁，學生不用一直往下捲才找得到生詞 */
  const TABMETA={d:{ic:'📖',t:LT({zh:'課文',cn:'课文',en:'Text',vi:'Bài khoá'})},
                 v:{ic:'📇',t:LT({zh:'生詞',cn:'生词',en:'Vocabulary',vi:'Từ vựng'})},
                 q:{ic:'💬',t:LT({zh:'問題與討論',cn:'问题与讨论',en:'Questions',vi:'Câu hỏi'})}};
  const sec=(parts,icon,label,key,defOpen)=>{
    const b=(parts||[]).filter(x=>x&&String(x.h||'').trim());
    if(!b.length)return '';
    const groups=[];b.forEach(x=>{const g=groups.find(y=>y.k===x.k);if(g){g.h+=x.h;g.n+=(x.n||0);}else groups.push({k:x.k,n:x.n||0,h:x.h});});
    /* SECOPEN_V813 學生自己開關過就聽他的；沒開關過才看 defOpen（純語法的課預設打開） */
    const _hasPref=!!(S.secOpen&&Object.prototype.hasOwnProperty.call(S.secOpen,key));
    const _open=(_hasPref?!!S.secOpen[key]:!!defOpen)?' open':'';
    const head=`<details class="ls-sec"${_open} data-sec="${esc(key)}"><summary class="ls-sec-h">${icon} ${label}</summary>`;
    if(groups.length<=1)return head+`<div class="ls-sec-b">${groups.map(g=>g.h).join('')}</div></details>`;
    const saved=(S.secTab&&S.secTab[key]);
    const cur=groups.some(g=>g.k===saved)?saved:groups[0].k;
    const bar=groups.map(g=>{const m=TABMETA[g.k]||{ic:'',t:''};
      return `<button type="button" class="lsec-tab${g.k===cur?' on':''}" data-act="secTab" data-id="${esc(key)}::${g.k}">${m.ic} ${esc(m.t)}${g.n?`<span class="lsec-n">${g.n}</span>`:''}</button>`;}).join('');
    const body=groups.map(g=>`<div class="lsec-pane${g.k===cur?'':' hide'}" data-k="${g.k}">${g.h}</div>`).join('');
    return head+`<div class="ls-sec-b"><div class="lsec-tabs">${bar}</div>${body}</div></details>`;};
  const gpqs=qsAll.filter(q=>!isRefItem(q));
  /* ===== 依課本編排：對話一→生詞一→語法一→對話二→生詞二→語法二→短文→生詞三→（短文語法） =====
     只要有任何一個語法點的 seg 是數字（＝對應第幾段課文），就用這種分段方式；
     沒有設定的教材（例如時代華語三）維持原本的「對話語法／短文語法」兩大區。 */
  const splitMode=gps.some(g=>/^\d+$/.test(String((g&&g.seg)||'')));
  if(splitMode){
    const GNUM=['','一','二','三','四','五','六'];
    const dOrder=[];seq.forEach(e=>{if(e.t==='d'&&dOrder.indexOf(e.i)<0)dOrder.push(e.i);});
    for(let i=0;i<dlgs.length;i++)if(dOrder.indexOf(i)<0)dOrder.push(i);
    const partsOf={},push=(i,o)=>{(partsOf[i]=partsOf[i]||[]).push(o);};
    seq.forEach(e=>{if(e.t==='d')push(e.i,{k:'d',n:0,h:dialogueBlockHtml(l,e.i,opts)});
      else if(e.t==='v')push(e.i,{k:'v',n:nV(e.i),h:vocabSectionHtml(l,e.i,opts)});
      else if(e.t==='q')push(e.i,{k:'q',n:nQ(e.i),h:discSectionHtml(l,e.i,opts)});});
    const shortIdx=dOrder.filter(isShort)[0];
    const gramOf={};
    gps.forEach((g,gi)=>{const sg=String((g&&g.seg)||'');
      let di=/^\d+$/.test(sg)?Number(sg):(sg==='短文'&&shortIdx!=null?shortIdx:0);
      if(!(di>=0&&di<dlgs.length))di=0;
      (gramOf[di]=gramOf[di]||[]).push(gi);});
    let html='',gn=0;
    dOrder.forEach(i=>{
      const ttl=secName(((dlgs[i]||{}).title||'').trim()||(isShort(i)?'短文':'對話'+(i+1)));/* SECNAME_V969 */
      html+=sec(partsOf[i]||[],isShort(i)?'📄':'📖',ttl,l.id+'::d'+i);
      const gl=gramOf[i]||[];
      if(gl.length){gn++;
        const gau=((l.gram_audio||{})[String(i)]||'').trim();
        const gh=gl.map((gi,k)=>grammarSectionHtml(l,gi,qsAll,opts,k+1));
        if(gau)gh.unshift(`<div class="lesson-block"><div class="lesson-label">${LT({zh:'語法朗讀',cn:'语法朗读',en:'Grammar audio',vi:'Đọc ngữ pháp'})}</div>${audioHtml(gau)}</div>`);
        /* 只有一組語法就不編號，直接叫「語法」 */
        const _gTot=dOrder.filter(x=>(gramOf[x]||[]).length).length;
        const _gn=(_gTot<=1)?'':(GNUM[gn]||gn);
        const glab=LT({zh:'語法'+_gn,cn:'语法'+_gn,en:'Grammar'+(_gTot<=1?'':' '+gn),vi:'Ngữ pháp'+(_gTot<=1?'':' '+gn)});
        html+=sec(gh.map(h=>({k:'g',n:0,h})),'📘',glab,l.id+'::g'+i);}
    });
    actCultParts(l).forEach(x=>{html+=sec([{k:'x',n:0,h:x.h}],x.ic,x.lab,l.id+'::'+x.key);});
    const _nh=notesBlockHtml(l);
    if(_nh)html+=sec([{k:'n',n:0,h:_nh}],'📌',notesLabel(),l.id+'::notes');
    return gpracBarHtml(l)+videoHtml(l.video_url)+handoutHtml(l)+resourcesHtml(l)+warmSecHtml(sec,l)+html+tail+examplesHtml(l.examples);
  }
  /* STARTPRAC_V1456 Quinn：「我感覺開始作答這邊沒有存在的必要」。
     同一頁上面是「✏️ 開始作答　還有 28 題」，下面是「📊 本課完成度　0 / 28 題已完成」——
     同一個數字講兩次，而且進度條在整頁最後面，看到的時候早就滑過去了。
     合併成一塊放最上面：進度條、數字、還有那顆會跳到第一題沒寫完的按鈕。 */
  return gpracBarHtml(l)+videoHtml(l.video_url)+handoutHtml(l)+resourcesHtml(l)+warmSecHtml(sec,l)
    +(function(){const hd=dlgText.some(x=>x&&x.k==='d'&&String(x.h||'').trim());/*VOCONLY_V66 只有生詞就不要叫「對話內容」*/
      /* WARMUP_V1617 第五冊是文章不是對話：段落名稱都是「課文…」就叫「課文」 */
      const _ess=lessonDialogues(l).length&&lessonDialogues(l).every(d=>/^課文/.test(String((d&&d.title)||'').trim()));
      return sec(dlgText,hd?'📖':'📇',hd?(_ess?LT({zh:'課文',cn:'课文',en:'Text',vi:'Bài đọc'}):pk(SLAB.dlg,'對話內容')):LT({zh:'生詞',cn:'生词',en:'Vocabulary',vi:'Từ vựng'}),l.id+'::dlg');})()
    +(function(){/* GRAMONLY_V812 整課只有語法（例如「看圖學中文語法」這種語法書），
        沒有對話也沒有短文，就不要叫「對話語法」，直接叫「語法」。 */
      const hasText=(dlgText||[]).some(x=>x&&String(x.h||'').trim())
                  ||(shortText||[]).some(x=>x&&String(x.h||'').trim());
      const lab=hasText?pk(SLAB.dlgG,'對話語法'):LT({zh:'語法',cn:'语法',en:'Grammar',vi:'Ngữ pháp'});
      /* 整課只有語法的書，這一區就是全部內容，預設打開，學生才找得到題目 */
      return sec(dlgGram.map(h=>({k:'g',n:0,h})),'📘',lab,l.id+'::dlgG',!hasText);})()
    +sec(shortText,'📄',pk(SLAB.sh,'短文內容'),l.id+'::sh')
    +sec(shortGram.map(h=>({k:'g',n:0,h})),'📘',pk(SLAB.shG,'短文語法'),l.id+'::shG')
    +actCultParts(l).map(x=>sec([{k:'x',n:0,h:x.h}],x.ic,x.lab,l.id+'::'+x.key)).join('')
    +(notesBlockHtml(l)?sec([{k:'n',n:0,h:notesBlockHtml(l)}],'📌',notesLabel(),l.id+'::notes'):'')
    +tail+examplesHtml(l.examples);}
function gpLabel(lab){lab=(lab||'').trim();if(!lab)return '';const m=GP_LBL[lab];if(m&&(S.lang==='en'||S.lang==='vi'))return m[S.lang]||lab;return lab;}
// 例句若是對話（A：… B：… 或 人名：…），自動在換人說話時斷行，不再擠成一行
function exTurns(s){const m=String(s||'').replace(/([。！？?!.])[ 　\t]+(?=[^\s，,。！？?!.：:、；;]{1,4}[：:])/g,'$1');return m.split('').map(p=>annotate(p)).join('<br>');}
/* 課本裡「一則例句」可能是兩句對話（孩子：…／媽媽：…），資料是分行存的，
   要先把成對的說話行併回同一則，否則三則例句會被數成五則。 */
function exIsTurn(x){return /^[^\s，,。！？?!.：:、；;]{1,4}[：:]/.test(String(x||'').trim());}
function exTurnCount(x){return String(x||'').replace(/([。！？?!.]?)[\s／/]+(?=[^\s，,。！？?!.：:、；;／/]{1,4}[：:])/g,'$1\n').split('\n').map(y=>y.trim()).filter(Boolean).length;}
function exGroupLines(exl){const out=[];
  (exl||[]).forEach(x=>{const last=out[out.length-1];
    if(last&&exIsTurn(x)&&last.length===1&&exIsTurn(last[0])&&exTurnCount(last[0])===1)last.push(x);
    else out.push([x]);});
  return out.map(a=>a.join('\n'));}
/* 例句：一句一列；若是 A：… B：… 的對話，說話人各自一行並對齊 */
function exLinesHtml(str){
  const raw=pyBreak(String(str||'')).replace(/([。！？?!.]?)[ \t\u3000／/]+(?=[^\s，,。！？?!.：:、；;／/]{1,4}[：:])/g,'$1\n');
  const lines=raw.split('\n').map(x=>x.trim()).filter(Boolean);
  const isDlg=lines.length>1&&lines.every(x=>/^[^\s，,。！？?!.：:、；;]{1,4}[：:]/.test(x));
  if(!isDlg)return `<div class="ex-line">${lines.map(x=>annotate(x)).join('<br>')}</div>`;
  return lines.map(x=>{const m=x.match(/^([^\s，,。！？?!.：:、；;]{1,4})[：:]\s*([\s\S]*)$/);
    return m?`<div class="ex-turn"><span class="ex-sp">${esc(m[1])}</span><span class="ex-tx">${annotate(m[2])}</span></div>`
            :`<div class="ex-turn"><span class="ex-tx">${annotate(x)}</span></div>`;}).join('');
}
/* GPLANG_V1461 語法說明要看原文還是越南文：
     老師在這位學生的資料裡指定了 en／vi 就照指定的；沒指定就跟著他自己選的介面語言。
     指定看越南文、可是這一段還沒翻譯的，自動退回原文——不會變空白。 */
function gpLangWant(){
  const f=String((S.me&&S.me.gp_lang)||'').trim();
  if(f==='vi'||f==='en')return f;
  return (S.lang==='vi')?'vi':'en';}
function gpText(b){
  const raw=String((b&&b.text)||'').trim();
  if(gpLangWant()!=='vi')return raw;
  const vi=String((b&&b.text_vi)||'').trim();
  return vi||raw;}
function gpBlocksHtml(g){return (g.blocks||[]).map(b=>{
    const lab=(b.label||'').trim(),txt=gpText(b),exl=(b.ex||'').split('\n').map(s=>s.trim()).filter(Boolean);/* GPLANG_V1461 */
    if(lab==='小節')return txt?`<div class="gp-subsec">${esc(txt)}</div>`:'';
    if(!lab&&!txt&&!exl.length&&!(b.img||'').trim())return '';
    const mono=/[+＋]/.test(txt)&&txt.length<=60;
    const body=txt?(mono?`<div class="gp-struct">${esc(txt).replace(/\n/g,'<br>')}</div>`:`<div class="gp-text">${esc(txt).replace(/\n/g,'<br>')}</div>`):'';
    const im=(b.img||'').trim();
    const imh=im?`<div class="gp-img"><img src="${esc(im)}" alt="" loading="lazy" data-act="picBig" data-src="${esc(im)}"><div class="ls-img-hint">🔍 ${esc(LT({zh:'點圖可放大',cn:'点图可放大',en:'Tap to enlarge',vi:'Chạm để phóng to'}))}</div></div>`:'';
    const aud=Array.isArray(b.exAudio)?b.exAudio:[];
    const exg=exGroupLines(exl);
    /* EXNUM_V1458 Quinn：「這裡還是看到題號跟數字重複？」
       這一排是 <ol>，瀏覽器自己會印 1. 2. 3.，可是課本打進來的字本身
       常常也帶著「1.」「2. 」。V1444 只處理了題目的開頭，例句漏掉了。
       用同一個 qStripNo（只吃 1～99 加分隔符，「3 個人」這種不會被動到）。 */
    const ex=exg.length?`<div class="gp-exwrap"><div class="gp-seclbl">${esc(LT({zh:'例句',cn:'例句',en:'Examples',vi:'Câu ví dụ'}))}</div><ol class="gp-ex-ol">${exg.map((s,i)=>{const au=aud[i];
      return `<li class="gp-ex-li"><div class="gp-ex-body">${exLinesHtml(qStripNo(s))}</div>${au?`<button type="button" class="gp-ex-play" data-act="exAudio" data-url="${esc(au)}" title="${esc(LT({zh:'播放',cn:'播放',en:'Play',vi:'Phát'}))}">▶</button>`:''}</li>`;}).join('')}</ol></div>`:'';
    const autoLab=(!lab&&txt&&!mono)?LT({zh:'說明',cn:'说明',en:'Explanation',vi:'Giải thích'}):'';
    const labHtml=lab?`<div class="gp-seclbl">${esc(gpLabel(lab))}</div>`:(autoLab?`<div class="gp-seclbl">${esc(autoLab)}</div>`:'');
    return `<div class="gp-sec">${labHtml}${body}${imh}${ex}</div>`;
  }).join('');}
function gpFold(g,gi,extra,num,nq){const dn=(num!=null?num:gi+1);
  /* GPQN_V813 標題右邊標「✏️ N 題」，學生一眼就知道這個框裡面有練習 */
  const qn=(nq>0)?`<span class="gp-qn">✏️ ${nq}${LT({zh:' 題',cn:' 题',en:'',vi:''})}</span>`:'';
  return `<details class="disc gp-fold"><summary><span class="gp-tag">${t('grammar')} ${dn}</span>${g.title?'<span class="gp-fold-title">'+esc(g.title)+'</span>':''}${qn}</summary><div class="gp-fold-body">${gpBlocksHtml(g)}${extra||''}</div></details>`;}
function noteFold(n,i){return `<details class="disc gp-fold"><summary><span class="gp-tag">${LT({zh:'注釋',cn:'注释',en:'Note',vi:'Chú thích'})} ${i+1}</span>${n.title?'<span class="gp-fold-title">'+esc(n.title)+'</span>':''}</summary><div class="gp-fold-body">${gpBlocksHtml(n)}</div></details>`;}
function notesBlockHtml(l){const _r=(l&&l.notes);const ns=(Array.isArray(_r)?_r:[]).filter(n=>n&&(n.title||(n.blocks||[]).length));if(!ns.length)return '';/*NOTES_GUARD_V62*/
  return `<div class="lesson-block">${ns.map((n,i)=>noteFold(n,i)).join('')}</div>`;}
function notesLabel(){return LT({zh:'注釋 Notes',cn:'注释 Notes',en:'Notes',vi:'Chú thích'});}
function gpCardHtml(g,gi){return `<div class="gp-card2"><div class="gp-card2-head"><span class="gp-tag">${t('grammar')} ${gi+1}</span>${g.title?`<span class="gp-card2-title">${esc(g.title)}</span>`:''}</div>${gpBlocksHtml(g)}</div>`;}
function grammarHtml(gps){if(!Array.isArray(gps)||!gps.length)return '';
  return `<div class="lesson-block"><div class="lesson-label">${t('grammar')}</div>${gps.map((g,gi)=>gpFold(g,gi)).join('')}</div>`;}
/* 上課內容：每個語法卡下面附上該語法的互動練習（不算分、即時對錯／自我對照） */
function isCanvasQ(q){return q.type==='write'||(q.type==='fill'&&q.input_mode==='write');}
function transcriptHtml(l){/*TRANSCRIPT_V75 老師沒開就完全不輸出*/
  if(!l||!l.transcript_open)return '';
  const tr=Array.isArray(l.transcript)?l.transcript:[];
  if(!tr.length)return '';
  const body=tr.map(it=>{
    const turns=(Array.isArray(it.turns)?it.turns:[]).map(t=>{
      const w=String(t&&t.who||'');
      return '<div class="tsc-t"><span class="tsc-w'+(w.indexOf('\u5973')>=0?' f':'')+'">'+esc(w)+'</span><span>'+esc(String(t&&t.text||''))+'</span></div>';
    }).join('');
    const q=it&&it.question?'<div class="tsc-q">Question\uff1a'+esc(String(it.question))+'</div>':'';
    return '<div class="tsc-item"><div class="tsc-no">'+esc(String(it&&it.no!=null?it.no:''))+'</div>'+turns+q+'</div>';
  }).join('');
  return '<div class="tsc"><div class="tsc-h" onclick="window.TSCTOG(this)"><span>\ud83c\udfa7 \u807d\u529b\u6587\u672c</span><span class="grow"></span><span class="chev">\u25b8</span></div><div class="tsc-b hide">'+body+'</div></div>';
}
window.TSCTOG=function(h){var b=h.nextElementSibling,c=h.querySelector('.chev');if(!b)return;
  var open=b.classList.toggle('hide')===false;if(c)c.textContent=open?'\u25be':'\u25b8';};
/* AUTOFILL_V1458 Quinn 問「爲什麼只出現 20/28」。原因是填空題以前「一律」等老師批改，
   學生一交卷，所有填空先算 0 分，看起來就像考壞了。
   改成三段：
     老師沒填標準答案、或是手寫板作答 → 還是老師批改（沒得自動比）
     填了標準答案而且學生答對   → 當場給分，不進待批改
     填了標準答案但對不起來     → 還是送到你面前（學生可能寫了另一種對的說法，
                                 這種要你判斷，不能直接判錯）
   所以這個函式多吃一個「學生寫了什麼」。不給第二個參數的呼叫點維持保守（當作要批改），
   行為跟以前一樣。 */
const respBlank=(r)=>r==null||r===''||(Array.isArray(r)&&!r.join(''));
function fillHasKey(q){ if(!q||q.type!=='fill')return false; if(q.input_mode==='write')return false;
  const a=Array.isArray(q.answer)?q.answer:((q.answer!=null&&q.answer!=='')?[q.answer]:[]);
  return a.some(x=>String(x==null?'':x).trim()!==''); }
function isManualQ(q,resp){
  if(!q)return false;
  if(q.type==='write'||q.type==='speak'||q.type==='qa'||q.type==='opt')return true;
  if(q.type==='choice')return (q.answer==null||q.answer==='');/*NOKEY_V64 沒填標準答案的單選題一律人工批改*/
  if(q.type==='fill'){
    if(!fillHasKey(q))return true;
    if(arguments.length<2)return true;
    if(respBlank(resp))return false;   /* 整格空白＝沒寫，直接算錯，不用麻煩老師看 */
    return !isCorrect(q,resp);
  }
  return false;}
function stripOptLabel(s){return String(s||'').replace(/^\s*[a-hA-HＡ-Ｈａ-ｈ]\s*[\.．、）)：:]\s*/,'').trim();}
function optBlank(s){return esc(String(s||'')).replace(/[_＿]{2,}/g,'<span class="opt-blank"></span>').replace(/\n/g,'<br>');}
/* 題型標籤：填空／問答／選填對學生來說都是「填答案」，標了只會混淆，只有作答方式真的不同才標 */
function showTypeTag(q){return !!q&&['write','speak','choice','match','order'].indexOf(q.type)>=0;}
/* 純選項欄（a~d 那一格）：不是題目，不編號、不計入題數 */
function isOptBank(q){return !!(q&&q.type==='opt'&&!((q.items||[]).length)&&!String(q.prompt||'').trim());}
function isRefItem(q){return !!(q&&(q.type==='note'||isOptBank(q)));}
function practiceItemHtml(q,n,noInstr){if(q.type==='note')return `<div class="pi-item">${qHtml(q,n,noInstr)}</div>`;
  const acts=(q.type==='fill'||isManualQ(q))?'':`<div class="pi-actions"><button class="btn btn-sm btn-accent" type="button" data-act="pcheck" data-q="${q.id}">${th('check')}</button></div>`;
  return `<div class="pi-item">${qHtml(q,n,noInstr)}${acts}<div class="q-feedback hide" id="pfb-${q.id}"></div></div>`;}
/* 依「同一句說明」把題目分成課本上的 練習①／練習②，說明和選項欄各只出現一次 */
const EXNO=['①','②','③','④','⑤','⑥','⑦','⑧'];
const BLANKRE=/[_＿]{1,3}\s*(\d{1,2})\s*[_＿]{1,3}/g;/*INLSEL_V72*/
let INLQ=null;
function inlineSelHtml(q,n){
  return '<span class="inl-sel"><b class="inl-no">'+n+'</b><select class="qsel inl" id="qsel-'+q.id+'">'+
    '<option value="">'+esc(LT({zh:'— 選 —',cn:'— 选 —',en:'— pick —',vi:'— chọn —'}))+'</option>'+
    (q.options||[]).map((o,i)=>'<option value="'+i+'">'+esc(o)+'</option>').join('')+'</select></span>';
}
window.MATTAB=function(el,i){/*MATTAB_V74*/
  var card=el.closest('.note-card');if(!card)return;
  card.querySelectorAll('.mat-tabs .mtb').forEach(function(b,k){b.classList.toggle('on',k===i);});
  var t=card.querySelector('.mat-txt'),g=card.querySelector('.mat-img');
  if(t)t.classList.toggle('hide',i!==0);
  if(g){g.classList.toggle('hide',i!==1);var im=g.querySelector('img');if(im)im.removeAttribute('loading');}
};
function numberedHtml(arr,noInstr){let n=0,li='';
  const ch=arr.filter(x=>x&&x.type==='choice');
  const bynum={};ch.forEach((q,i)=>{bynum[i+1]=q;});
  const inl={};const skip={};
  arr.forEach(q=>{if(!q||q.type!=='note')return;const p=String(q.prompt||'');let m;BLANKRE.lastIndex=0;
    while((m=BLANKRE.exec(p))){const t=bynum[Number(m[1])];if(t&&t.layout==='select'){inl[Number(m[1])]=t;skip[t.id]=1;}}});
  const hasInl=Object.keys(inl).length>0;
  return arr.map(q=>{
    if(isRefItem(q)){if(hasInl&&q.type==='note'){INLQ=inl;const h=practiceItemHtml(q,-1,noInstr);INLQ=null;return h;}
      return practiceItemHtml(q,-1,noInstr);}
    const st=n;n+=(q.type==='opt'&&(q.items||[]).length>1)?(q.items||[]).length:1;
    if(skip[q.id])return '';
    const cur=String(q.instruction||'').trim();const same=!!cur&&cur===li;if(cur)li=cur;
    return practiceItemHtml(q,st,noInstr||same);}).join('');}
function optBankHtml(opts){return (opts||[]).length?`<div class="opt-bank"><div class="opt-bank-hd">${LT({zh:'選項',cn:'选项',en:'Options',vi:'Lựa chọn'})}</div>${opts.map((o,i)=>`<div class="opt-bank-row"><span class="opt-lab">${String.fromCharCode(97+i)}</span><span class="opt-bank-txt">${esc(stripOptLabel(o))}</span></div>`).join('')}</div>`:'';}
/* 同一句說明只要文字一樣就是同一個練習：忽略空白與全半形波浪號的差異；
   中間夾雜其他練習的題目也會歸回原本那一個練習，不會被切成兩塊。 */
function insKey(s){return String(s||'').replace(/[\s\u3000]+/g,'').replace(/[~～〜]/g,'~').replace(/[，,]/g,'，').replace(/[；;]/g,'；').trim();}
function exGroupsOf(qs){
  const arr=(qs||[]).slice();
  const orig=arr.map(q=>insKey(q.instruction));
  const keys=orig.slice();
  arr.forEach((q,i)=>{
    if(keys[i])return;                       // 有寫說明就用自己的
    const sub=String(q.gp_sub||'').trim();
    let k='';
    if(sub)for(let j=0;j<arr.length;j++){    // 沒寫說明 → 先找同一小題組、有說明的題目
      if(j!==i&&orig[j]&&String(arr[j].gp_sub||'').trim()===sub){k=orig[j];break;}}
    if(!k)for(let j=i-1;j>=0;j--){if(orig[j]){k=orig[j];break;}}  // 再退一步：接續上一題
    keys[i]=k;
  });
  const gs=[],idx=Object.create(null);
  arr.forEach((q,i)=>{const k=keys[i],raw=String(q.instruction||'').trim();
    if(idx[k]===undefined){idx[k]=gs.length;gs.push({k:k,label:raw,qs:[]});}
    else if(!gs[idx[k]].label&&raw)gs[idx[k]].label=raw;
    gs[idx[k]].qs.push(q);});
  return gs;
}
/* EXVI_V1669 Quinn：「切換越南文，作業的標題請幫我翻譯成越南文」。
   練習的說明（例：Give affirmative responses.）是英文；越南文介面時走跟生詞一樣的自動翻譯（存在瀏覽器，同一句只翻一次）。
   有中文字的說明不動。 */
function exInsHtml(label){const t=String(label||'');
  if(S.lang==='vi'&&/[A-Za-z]{3}/.test(t)&&!/[\u3400-\u9fff]/.test(t)){
    setTimeout(()=>{try{hydrateVi([t]);}catch(e){}},0);
    return `<div class="pi-ex-ins" data-trvi="${esc(t)}">${esc(viOf(t))}</div>`;}
  return `<div class="pi-ex-ins">${esc(t)}</div>`;}
function exBlocksHtml(qs){
  const gs=exGroupsOf(qs);
  if(gs.length<=1&&!(gs[0]&&gs[0].label))return `<div class="pi-wrap">${numberedHtml(qs)}</div>`;
  const exLab=LT({zh:'練習',cn:'练习',en:'Exercise',vi:'Bài tập'});
  return gs.map((g,i)=>{
    const banks=g.qs.filter(isOptBank);const rest=g.qs.filter(q=>!isOptBank(q));
    const merged=banks.reduce((a,b)=>a.concat(b.options||[]),[]);
    return `<div class="pi-ex"><div class="pi-ex-h">${esc(exLab)} ${EXNO[i]||(i+1)}</div>`
      +(g.label?exInsHtml(g.label):'')
      +optBankHtml(merged)
      +`<div class="pi-wrap">${numberedHtml(rest,true)}</div></div>`;}).join('');
}
function grammarPracticeHtml(l){
  const gps=l.grammar_points||[];const qsAll=questionsOf(l.id);
  const numbered=numberedHtml;
  if(!gps.length){
    const fb=l.key_points?`<div class="lesson-block"><div class="lesson-label">${t('keys')}</div><div class="prose">${esc(l.key_points)}</div></div>`:'';
    return fb+(qsAll.length?`<div class="lesson-block"><div class="lesson-label">${t('practice')}</div><div class="pi-wrap">${numbered(qsAll)}</div></div>`:'');
  }
  const cards=gps.map((g,gi)=>{
    const qs=qsAll.filter(q=>q.gp_index===gi);
    let prac='';
    if(qs.length)prac=exBlocksHtml(qs);
    return gpFold(g,gi,prac);
  }).join('');
  const untag=qsAll.filter(q=>q.gp_index==null);
  const untagHtml=untag.length?`<div class="lesson-block"><div class="lesson-label">${t('practice')}</div><div class="pi-wrap">${numbered(untag)}</div></div>`:'';
  return `<div class="lesson-block"><div class="lesson-label">${t('grammar')}</div>${cards}</div>${untagHtml}`;}
function readResp(q){
  if(q.type==='choice'){const sel=document.getElementById('qsel-'+q.id);/*QSEL_V70*/
    if(sel)return sel.value===''?null:Number(sel.value);
    const c=document.querySelector('input[name="q-'+q.id+'"]:checked');return c?Number(c.value):null;}
  if(q.type==='fill'){if(q.input_mode==='write')return canvasDataURL(document.getElementById('hw-'+q.id));
    const n=fillBlankCount(q.prompt);
    if(n>1){const vals=[];for(let k=0;k<n;k++){const el=document.getElementById('fill-'+q.id+(k===0?'':'-'+k));vals.push(el?el.value:'');}return vals;}
    const inp=document.getElementById('fill-'+q.id);return inp?inp.value:'';}
  if(q.type==='order'){const sh=SHUF[q.id]||[];return (responses[q.id]||[]).map(i=>sh[i]);}
  if(q.type==='match')return $$('select[data-q="'+q.id+'"]').map(s=>s.value);
  if(q.type==='write')return canvasDataURL(document.getElementById('hw-'+q.id));
  if(q.type==='qa'){const vs=[];let k=0;
    for(;;){const el=document.getElementById('qa-'+q.id+(k===0?'':'-'+k));if(!el)break;vs.push(el.value||'');k++;}
    if(!vs.length)return '';
    return vs.some(x=>String(x).trim())?vs.join('\n'):'';}
  if(q.type==='opt'){return (q.items||[]).map((it,i)=>{if(it.mode==='open'){const ta=document.querySelector('textarea.optopen[data-q="'+q.id+'"][data-item="'+i+'"]');return {t:ta?ta.value:''};}const picks=[...document.querySelectorAll('input.optck[data-q="'+q.id+'"][data-item="'+i+'"]:checked')].map(c=>Number(c.value));return {s:picks};});}
  return null;}

/* ---- 繁簡自動轉換（OpenCC）：簡中→簡體、繁中→繁體；其他語言不轉 ---- */
let CONV={cn:null,zh:null};
function initConv(){if(window.OpenCC&&OpenCC.Converter){try{CONV.cn=OpenCC.Converter({from:'tw',to:'cn'});CONV.zh=OpenCC.Converter({from:'cn',to:'tw'});}catch(e){}}}
function convEl(root){const conv=CONV[S.lang];if(!conv||!root)return;
  if(root.closest&&root.closest('.noconv'))return;
  const w=document.createTreeWalker(root,NodeFilter.SHOW_TEXT,{acceptNode(n){
    const p=n.parentElement;
    return (p&&p.closest&&p.closest('.noconv'))?NodeFilter.FILTER_REJECT:NodeFilter.FILTER_ACCEPT;}});
  const arr=[];let n;while(n=w.nextNode())arr.push(n);for(const node of arr){const v=node.nodeValue;if(v&&/[㐀-鿿]/.test(v)){const c=conv(v);if(c!==v)node.nodeValue=c;}}}
function convScreen(){convEl(document.getElementById('screen'));try{initSlides();}catch(e){}}

/* ---- 手寫題：畫布作答 ---- */
const HW={zh:{clear:'清除',hint:'用滑鼠／手指／觸控筆書寫',pending:'已送出，等老師批改',pendingNote:'題手寫／口說待老師批改',recStart:'開始錄音',recStop:'⏹ 停止錄音',recRedo:'🎙️ 重新錄音',recHint:'按下開始，唸出題目內容',recing:'錄音中…',recDone:'✓ 已錄好，可試聽',recDenied:'無法使用麥克風，請允許權限',recUploading:'上傳錄音中…'},en:{clear:'Clear',hint:'Write with mouse / finger / stylus',pending:'Submitted — waiting for teacher',pendingNote:'question(s) pending review',recStart:'Start recording',recStop:'⏹ Stop',recRedo:'🎙️ Re-record',recHint:'Tap start, then say the prompt aloud',recing:'Recording…',recDone:'✓ Recorded — you can play it back',recDenied:'Cannot access microphone — please allow it',recUploading:'Uploading recording…'},vi:{clear:'Xoá',hint:'Viết bằng chuột / ngón tay / bút',pending:'Đã nộp — chờ giáo viên chấm',pendingNote:'câu chờ chấm',recStart:'Bắt đầu ghi âm',recStop:'⏹ Dừng',recRedo:'🎙️ Ghi lại',recHint:'Nhấn bắt đầu rồi đọc to đề bài',recing:'Đang ghi âm…',recDone:'✓ Đã ghi — có thể nghe lại',recDenied:'Không dùng được micro — vui lòng cho phép',recUploading:'Đang tải lên…'}};
Object.assign(HW.zh,{check:'檢查答案',reveal:'看答案',selfcheckMsg:'寫好了嗎？跟下面的答案對照看看'});Object.assign(HW.en,{check:'Check',reveal:'Show answer',selfcheckMsg:'Done? Compare with the answer below'});Object.assign(HW.vi,{check:'Kiểm tra',reveal:'Xem đáp án',selfcheckMsg:'Xong chưa? Đối chiếu với đáp án bên dưới'});
function th(k){if(S.lang==='cn'&&CONV.cn)return CONV.cn(HW.zh[k]);return (HW[S.lang]&&HW[S.lang][k])||HW.zh[k];}
function setupCanvas(cv){
  const ctx=cv.getContext('2d');ctx.lineWidth=9;ctx.lineCap='round';ctx.lineJoin='round';ctx.strokeStyle='#16202E';
  let drawing=false,last=null;
  const pos=e=>{const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)*(cv.width/r.width),y:(e.clientY-r.top)*(cv.height/r.height)};};
  cv.addEventListener('pointerdown',e=>{drawing=true;last=pos(e);try{cv.setPointerCapture(e.pointerId);}catch(_){}e.preventDefault();});
  cv.addEventListener('pointermove',e=>{if(!drawing)return;const p=pos(e);ctx.beginPath();ctx.moveTo(last.x,last.y);ctx.lineTo(p.x,p.y);ctx.stroke();last=p;cv.dataset.drawn='1';e.preventDefault();});
  cv.addEventListener('pointerup',()=>{drawing=false;});
  cv.addEventListener('pointercancel',()=>{drawing=false;});
  cv.addEventListener('pointerleave',()=>{drawing=false;});
}
function setupCanvases(){document.querySelectorAll('.hw-canvas').forEach(cv=>{if(!cv.dataset.ready){cv.dataset.ready='1';setupCanvas(cv);}});}
function canvasDataURL(cv,WW){if(!cv||cv.dataset.drawn!=='1')return null;const W=WW||520,H=Math.round(W*cv.height/cv.width);const o=document.createElement('canvas');o.width=W;o.height=H;const c=o.getContext('2d');c.fillStyle='#fff';c.fillRect(0,0,W,H);c.drawImage(cv,0,0,W,H);return o.toDataURL('image/png');}

// 填空空格：底線（半形 _ 或全形 ＿）連續 2 個以上＝一個空格
const BLANK_RE=/[_＿]{2,}/g;
function fillBlankCount(p){return ((p||'').match(/[_＿]{2,}/g)||[]).length;}
function fillBetween(p){const parts=(p||'').split(/[_＿]{2,}/);return parts.length>2?parts.slice(1,parts.length-1):[];}
function reconFill(p,arr){const bt=fillBetween(p);let s=(arr&&arr[0])||'';for(let k=1;k<(arr?arr.length:0);k++)s+=(bt[k-1]||'')+(arr[k]||'');return s;}
function gradeFill(q,resp){const t2s=s=>{try{return CONV.cn?CONV.cn(s):s;}catch(e){return s;}};const norm=s=>t2s((s||'').trim().toLowerCase().replace(/\s+/g,''));const r=Array.isArray(resp)?norm(reconFill(q.prompt,resp)):norm(resp);return r!==''&&(q.answer||[]).map(norm).includes(r);}
function isCorrect(q,resp){
  if(q.type==='choice')return q.answer!=null&&q.answer!==''&&resp!=null&&Number(resp)===Number(q.answer);/*NOKEY_V64*/
  if(q.type==='fill')return gradeFill(q,resp);
  if(q.type==='order')return (resp||[]).length>0&&(resp||[]).join('')===(q.options||[]).join('');
  if(q.type==='match')return (q.options||[]).length>0&&(q.options||[]).every((p,i)=>(resp||[])[i]===p.r);
  return false;}

/* ============ state ============ */
const S={me:null,lessons:[],questions:[],results:[],sentences:[],quizzes:[],quizResults:[],discussions:[],section:'home',practiceSet:null,graded:false,discRef:{},
  lang:localStorage.getItem('hyc_lang')||'zh',theme:localStorage.getItem('hyc_theme')||'light',fs:localStorage.getItem('hyc_fs')||'std',
  ann:'off',/* 拼音／注音自動標音已停用（常有誤），一律關閉 */
  authTab:((function(){try{return new URLSearchParams(location.search).get('reg')==='1'?'reg':'login';}catch(e){return 'login';}})()),/* OCREG_V1258 官網的「線上課」入口直接開註冊 */
  flashIdx:0,flashFlip:false};
let responses={},SHUF={},GRADE=null,AUTOSAVE=null;
const myGroups=()=>Array.isArray(S.me&&S.me.groups)?S.me.groups:[];
const classMetaOf=(cls)=>{const m=(S.classMeta&&S.classMeta.meta)||{};return m[cls]||{};};
/* BOOKCOVER_V1459 老師在後台替每一本教材上傳的封面。存在 classmeta 那份文件的 covers 欄，
   key 是教材名稱——「一門課」本來就是用教材名稱分組的，所以直接對得上。
   沒上傳的教材回傳空字串，卡片就沿用原本的漸層色塊。 */
const bookCoverOf=(name)=>{const c=(S.classMeta&&S.classMeta.covers)||{};return c[String(name||'').trim()]||'';};
/* 上課教室 Meet 連結：優先用學生自己的，其次用團班設定的 */
function myMeetUrl(){if(/^https?:\/\//i.test((S.me&&S.me.meet_url)||''))return S.me.meet_url;for(const g of myGroups()){const m=classMetaOf(g).meet;if(/^https?:\/\//i.test(m||''))return m;}return '';}
function meetCardHtml(){if(S.preview)return '';const u=myMeetUrl();if(!u)return '';const lab=S.lang==='en'?'Enter classroom':(S.lang==='vi'?'Vào lớp học':'進入上課教室');return `<a class="meet-card" href="${esc(u)}" target="_blank" rel="noopener"><span class="meet-ic">🎥</span><span class="meet-tx"><b>${lab}</b><small>Google Meet · ${LT({zh:'點此直接上課',cn:'点此直接上课',en:'tap to join your lesson',vi:'bấm vào để vào học'})}</small></span><span class="meet-go">→</span></a>`;}
function classBannerHtml(){const _grp=myGroups();if(S.preview||!_grp.length)return '';return `<div class="class-banner"><div class="cb-head"><span class="cb-ic">👥</span><span class="cb-label">${t('yourClass')}</span></div>${_grp.map(g=>{const cm=classMetaOf(g);const s=fmtSched(cm.schedule);const chips=[`<span class="cb-chip cb-cls">${esc(g)}</span>`];if(s)chips.push(`<span class="cb-chip">🕒 ${esc(s)}</span>`);if(cm.textbook)chips.push(`<span class="cb-chip">📖 ${esc(cm.textbook)}</span>`);return `<div class="cb-row">${chips.join('')}</div>`;}).join('')}<div class="cb-note">💡 ${t('classNote')}</div></div>`;}
function driveLinks(){const links=[],seen=new Set();
  const mine=(S.me&&S.me.drive_url)||'';if(/^https?:\/\//i.test(mine)){seen.add(mine);links.push({u:mine,label:''});}
  myGroups().forEach(g=>{const d=(classMetaOf(g).drive||'');if(/^https?:\/\//i.test(d)&&!seen.has(d)){seen.add(d);links.push({u:d,label:g});}});
  return links;}
function infoBarHtml(only){
  if(S.preview||!S.me)return '';
  const want=(k)=>!only||only.indexOf(k)>=0;
  const L=S.lang||'zh';
  const T={room:{zh:'上課教室',cn:'上课教室',en:'Classroom',vi:'Lớp học'},
           drive:{zh:'Drive 資料',cn:'Drive 资料',en:'Drive files',vi:'Tài liệu Drive'},
           cls:{zh:'我的班級',cn:'我的班级',en:'My class',vi:'Lớp của tôi'},
           pay:{zh:'繳費記錄',cn:'缴费记录',en:'Payments',vi:'Học phí'},
           days:{zh:'上課記錄',cn:'上课记录',en:'Attendance',vi:'Buổi đã học'}};
  const lb=k=>(T[k]&&(T[k][L]||T[k].zh))||'';
  const chips=[],panels=[];
  const meet=want('room')?myMeetUrl():'';
  if(meet)chips.push('<a class="info-chip" href="'+esc(meet)+'" target="_blank" rel="noopener">🎥 '+esc(lb('room'))+'</a>');
  const dl=want('drive')?driveLinks():[];
  if(dl.length===1)chips.push('<a class="info-chip" href="'+esc(dl[0].u)+'" target="_blank" rel="noopener">📁 '+esc(lb('drive'))+'</a>');
  else if(dl.length>1){chips.push('<button class="info-chip" data-act="infoTab" data-id="drive">📁 '+esc(lb('drive'))+' <span class="ic-n">'+dl.length+'</span></button>');
    panels.push('<div class="info-panel card hide" data-id="drive">'+dl.map(l=>'<a class="btn btn-sm btn-accent" style="margin:2px 8px 2px 0;text-decoration:none" href="'+esc(l.u)+'" target="_blank" rel="noopener">📂 '+(l.label?esc(l.label)+' · ':'')+esc(lb('drive'))+'</a>').join('')+'</div>');}
  const cb=want('cls')?classBannerHtml():'';
  if(cb){chips.push('<button class="info-chip" data-act="infoTab" data-id="cls">👥 '+esc(lb('cls'))+'</button>');
    panels.push('<div class="info-panel hide" data-id="cls">'+cb+'</div>');}
  const pl=want('pay')?payLogHtml(true):'';
  if(pl){const n=(Array.isArray(S.me.payments)?S.me.payments:[]).filter(p=>p&&(p.date||p.amount!=null)).length;
    chips.push('<button class="info-chip" data-act="infoTab" data-id="pay">🧾 '+esc(lb('pay'))+' <span class="ic-n">'+n+'</span></button>');
    panels.push('<div class="info-panel card hide" data-id="pay">'+pl+'</div>');}
  const cd=want('days')?classDaysHtml(true):'';
  if(cd){const n=(Array.isArray(S.me.class_log)?S.me.class_log:[]).filter(e=>e&&e.date).length;
    chips.push('<button class="info-chip" data-act="infoTab" data-id="days">🗓 '+esc(lb('days'))+' <span class="ic-n">'+n+'</span></button>');
    panels.push('<div class="info-panel card hide" data-id="days">'+cd+'</div>');}
  if(!chips.length)return '';
  const css='<style>.info-bar{display:flex;gap:8px;flex-wrap:wrap;margin:0 0 10px}'
    +'.info-chip{display:inline-flex;align-items:center;gap:6px;background:#fff;border:1px solid #FDF3D8;border-radius:999px;padding:7px 14px;font-size:14px;font-weight:600;color:#5B6B80;cursor:pointer;text-decoration:none;font-family:inherit;line-height:1.3}'
    +'.info-chip:hover{border-color:#1E4C86;color:#1E4C86}'
    +'.info-chip.on{background:#1E4C86;border-color:#1E4C86;color:#fff}'
    +'.info-chip .ic-n{background:#FDF3D8;color:#5B6B80;border-radius:999px;padding:0 7px;font-size:12px}'
    +'.info-chip.on .ic-n{background:rgba(255,255,255,.25);color:#fff}'
    +'.info-panel{margin:0 0 12px}</style>';
  return css+'<div class="info-bar">'+chips.join('')+'</div>'+panels.join('');
}
function driveCardHtml(){if(S.preview)return '';const links=[],seen=new Set();
  const mine=(S.me&&S.me.drive_url)||'';if(/^https?:\/\//i.test(mine)){seen.add(mine);links.push({u:mine,label:''});}
  myGroups().forEach(g=>{const d=(classMetaOf(g).drive||'');if(/^https?:\/\//i.test(d)&&!seen.has(d)){seen.add(d);links.push({u:d,label:g});}});
  if(!links.length)return '';
  const L=S.lang||'zh';
  const T=({zh:'Drive 資料',cn:'Drive 资料',en:'Drive files',vi:'Tài liệu Drive'})[L]||'Drive 資料';
  const hint=({zh:'講義、音檔等補充教材都放在這裡。',cn:'讲义、音档等补充教材都放在这里。',en:'Handouts and extra materials are here.',vi:'Tài liệu, file nghe bổ sung đều ở đây.'})[L]||'講義、音檔等補充教材都放在這裡。';
  const openLab=({zh:'開啟資料夾',cn:'打开资料夹',en:'Open folder',vi:'Mở thư mục'})[L]||'開啟資料夾';
  return '<div class="ann-card"><div class="ann-h">📁 '+T+'</div><div class="hint" style="margin:2px 0 8px">'+hint+'</div>'+links.map(l=>'<a class="btn btn-sm btn-accent" style="margin:2px 8px 2px 0;text-decoration:none" href="'+esc(l.u)+'" target="_blank" rel="noopener">📂 '+(l.label?esc(l.label)+' · ':'')+openLab+'</a>').join('')+'</div>';}
/* STUVI_V993 這一排本來只有中文，越南文學生看到的上課時段是「週一 19:00」。
   順序是週一＝0（跟教師端存的 d 一致），四種語言都照這個順序。 */
const _WDL={zh:['週一','週二','週三','週四','週五','週六','週日'],
            cn:['周一','周二','周三','周四','周五','周六','周日'],
            en:['Mon','Tue','Wed','Thu','Fri','Sat','Sun'],
            vi:['T2','T3','T4','T5','T6','T7','CN']};
const _WD=_WDL.zh;
function wdLabel(dateStr){const L=S.lang||'zh';const A=({zh:['週日','週一','週二','週三','週四','週五','週六'],cn:['周日','周一','周二','周三','周四','周五','周六'],en:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'],vi:['CN','T2','T3','T4','T5','T6','T7']})[L]||['週日','週一','週二','週三','週四','週五','週六'];const d=new Date(dateStr+'T00:00:00');return isNaN(d)?'':(A[d.getDay()]||'');}
const fmtSched=(sch)=>{const L=S.lang||'zh';const W=_WDL[L]||_WDL.zh;
  const sep=(L==='zh'||L==='cn')?'、':' · ';
  return (Array.isArray(sch)?sch:[]).filter(r=>r&&(r.s||r.e))
    .map(r=>(W[r.d!=null?r.d:0]||'')+' '+(r.s||'')+(r.e?'–'+r.e:'')).join(sep);};
/* OPENPLAN_V1594 老師在「開課時間表」排了開放日的課：透過班級拿到的，日期還沒到就先不顯示，到了那天自動出現。
   單獨指派給我的（assigned_ids）不看日期。 */
const _opToday=()=>{const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');};
/* LESROWC_V1596 一課也可以有自己的開放日（open_date，不分班），一個一個指派的學生也照這個日期。
   班級自己排的日期（open_dates[班]）比這個優先。 */
const assignedToMe=(x)=>{if(!x||!S.me)return false;const t=_opToday(),d0=String(x.open_date||'');
  if((x.assigned_ids||[]).includes(S.me.id)&&!(d0&&d0>t))return true;const ag=x.assigned_groups||[];
  if(!ag.length)return false;const od=x.open_dates||{};
  return myGroups().some(g=>{if(!ag.includes(g))return false;const d=String(od[g]||d0);return !(d&&d>t);});};
/* ANNFIX_V1457 公告讀不到的兩個原因，查後台的程式才確定：
   （一）後台只有一個地方會發公告（H.saveAnnounce），它存的是 {kind:'announcement', text:...}，
        完全沒有 title / body，而且畫面上寫明「所有學生登入首頁都會看到」——
        也就是沒有「發給誰」這回事，公告本來就是全站的。
   （二）學生端卻用 assignedToMe 過濾，而 assignedToMe 對「沒有 assigned_ids
        也沒有 assigned_groups」的資料一律回傳 false。兩件事湊在一起，
        公告在課程頁和首頁永遠是空的。
   annMine：沒有指定對象的公告＝給全部人（照後台那句話的意思）。
   annText：新舊兩種欄位都讀（舊資料有 title/body，現在存的是 text）。 */
const annMine=(a)=>{ if(!a)return false;
  const hasTarget=((a.assigned_ids||[]).length>0)||((a.assigned_groups||[]).length>0);
  return hasTarget?assignedToMe(a):true; };
const annText=(a)=>String((a&&(a.text||a.body||a.content))||'');
const annTitle=(a)=>String((a&&a.title)||'');
const myLessons=()=>S.lessons.filter(l=>assignedToMe(l)).sort((a,b)=>((a.order_index||0)-(b.order_index||0))||((a.created_at||'').localeCompare(b.created_at||'')));
const questionsOf=(lid)=>S.questions.filter(q=>q.lesson_id===lid).sort((a,b)=>(a.order_index||0)-(b.order_index||0));
const answerableOf=(lid)=>questionsOf(lid).filter(q=>!isRefItem(q)&&q.bank==='hw'); // 作業簿（hw）才在「作業」作答；上課語法練習留在上課內容
/* 與教師端同一套算法：請假不扣、免費不扣；按小時計費就以「時數」計算 */
function _logHours(e){if(!e||!e.start||!e.end)return null;const p=x=>{const a=String(x).split(':');return (+a[0]||0)*60+(+a[1]||0);};let m=p(e.end)-p(e.start);if(m<0)m+=1440;/* 跨午夜：如 22:00–00:00 */return m>0?Math.round(m/60*100)/100:null;}
function myHourly(){return !!(S.me&&S.me.fee_unit==='hour');}
/* BOTH_V1485 跟後台同一套：班別「兩種」的學生，每一堂用 e.ctype 判斷是團班還是一對一
   （'solo'＝一對一，其他＝團班）；團班請假照收、一對一請假不收。
   單價也分兩個：團班 tuition、一對一 tuition_solo。這裡要跟後台算出一樣的數字。 */
function _isBoth(s){return !!(s&&s.class_type==='兩種');}
function _eIsGrp(s,e){if(!s)return false;
  if(_isBoth(s))return !(e&&e.ctype==='solo');
  return s.class_type==='團班';}
function _eTuition(s,e){if(!s)return null;
  if(_isBoth(s)&&e&&e.ctype==='solo')return s.tuition_solo;
  return s.tuition;}
/* UNIT2_V1486 計價單位也分開：團班按堂、一對一按小時這種組合 */
function _eHourly(s,e){
  if(_isBoth(s)&&e&&e.ctype==='solo')return (s.fee_unit_solo==='hour');
  return !!(s&&s.fee_unit==='hour');}
function _unitSplit(s){return _isBoth(s)&&((s.fee_unit==='hour')!==(s.fee_unit_solo==='hour'));}
function myUnit(){const L={zh:['小時','堂'],cn:['小时','堂'],en:['hr','class'],vi:['giờ','buổi']}[S.lang||'zh']||['小時','堂'];return myHourly()?L[0]:L[1];}
function myFmtQty(n){if(n==null)return '—';const r=Math.round(n*100)/100;return (Math.abs(r-Math.round(r))<0.005)?String(Math.round(r)):String(r);}
function myLeft(){const s=S.me;if(!s||s.sessions_total==null||s.sessions_total==='')return null;
  if(_unitSplit(s))return null;/* UNIT2_V1486 兩種單位不同，加不起來 */
  const log=Array.isArray(s.class_log)?s.class_log:[];
  const skip=e=>!e||e.free||(!_eIsGrp(s,e)&&e.status==='leave');/* BOTH_V1485 */
  let used;if(myHourly()){used=0;log.forEach(e=>{if(skip(e))return;const h=_logHours(e);used+=(h!=null?h:1);});}
  else used=log.filter(e=>!skip(e)).length;
  return Math.round((Number(s.sessions_total)-used)*100)/100;}
const resultOf=(lid)=>S.results.find(r=>r.lesson_id===lid&&r.student_id===S.me.id);
function wrongQuestions(){const out=[],seen=new Set();
  S.results.forEach(r=>{if(r.status==='draft')return;const ans=r.answers||{};Object.keys(ans).forEach(qid=>{if(seen.has(qid))return;const q=S.questions.find(x=>x.id===qid);if(q&&!isManualQ(q)&&!isCorrect(q,ans[qid])){out.push(q);seen.add(qid);}});});
  return out;}
function myUid(){return (window.firebase&&firebase.auth&&firebase.auth().currentUser)?firebase.auth().currentUser.uid:((S.me&&S.me.uid)||null);}
/* ===== 🎮 即時比賽 學生作答端 ===== */
var SLQ={sess:null,id:null,unsub:null,code:null,answered:{},playId:null};
function slqFS(){return firebase.firestore();}
function slqBox(){var b=document.getElementById('slq');if(!b){b=document.createElement('div');b.id='slq';b.style.cssText='position:fixed;inset:0;z-index:99999;background:#1a1730;color:#fff;overflow:auto;display:none;font-family:inherit';document.body.appendChild(b);}return b;}
SLQ.join=async function(){
  /* SLQVI_V1302 這幾句越南學生也會看到，改成跟著語言走 */
  if(S.preview){alert(LT({zh:'預覽模式無法加入比賽。',cn:'预览模式无法加入比赛。',en:'You cannot join a live quiz in preview mode.',vi:'Chế độ xem thử không tham gia được cuộc thi.'}));return;}
  var code=(prompt(LT({zh:'輸入老師給的比賽代碼：',cn:'输入老师给的比赛代码：',en:'Enter the quiz code from your teacher:',vi:'Nhập mã cuộc thi giáo viên cho:'}))||'').trim();
  if(!/^\d{4,8}$/.test(code)){if(code)alert(LT({zh:'代碼格式不對（應為數字）。',cn:'代码格式不对（应为数字）。',en:'That code is not valid — it should be digits only.',vi:'Mã không đúng định dạng (chỉ gồm chữ số).'}));return;}
  try{
    var snap=await slqFS().collection('lessons').where('code','==',code).where('kind','==','livesession').limit(1).get();
    if(snap.empty){alert(LT({zh:'找不到這個代碼的比賽，請確認老師已建立。',cn:'找不到这个代码的比赛，请确认老师已建立。',en:'No quiz found with that code — check that your teacher has started it.',vi:'Không tìm thấy cuộc thi với mã này — hãy kiểm tra xem giáo viên đã tạo chưa.'}));return;}
    var doc=snap.docs[0];SLQ.id=doc.id;SLQ.code=code;SLQ.answered={};
    var name=(S.me&&S.me.name)||'學生';var uid=myUid()||('g'+Math.random().toString(16).slice(2));
    SLQ.playId=code+'_'+uid;
    await slqFS().collection('results').doc(SLQ.playId).set({kind:'liveplay',code:code,uid:uid,name:name,joined_at:new Date().toISOString(),created_at:new Date().toISOString()},{merge:true});
    slqBox().style.display='block';document.body.style.overflow='hidden';
    SLQ.unsub=slqFS().collection('lessons').doc(SLQ.id).onSnapshot(function(d){SLQ.sess=d.exists?d.data():null;slqRender();});
  }catch(e){alert(LT({zh:'加入失敗：',cn:'加入失败：',en:'Could not join: ',vi:'Không vào được: '})+((e&&e.message)||e));}
};
SLQ.answer=async function(i){
  var s=SLQ.sess;if(!s||s.status!=='q')return;var qi=s.qi;if(SLQ.answered[qi]!=null)return;
  if((Date.now()-(s.q_start||Date.now()))/1000>(s.time_limit||20))return;
  SLQ.answered[qi]=i;
  var ms=Math.max(0,Date.now()-(s.q_start||Date.now()));
  slqRender();
  try{var am={};am[qi]={o:i,ms:ms};await slqFS().collection('results').doc(SLQ.playId).set({answers:am},{merge:true});}catch(e){}
};
SLQ.close=function(){try{if(SLQ.unsub)SLQ.unsub();if(SLQ._tmr){clearInterval(SLQ._tmr);SLQ._tmr=null;}}catch(e){}slqBox().style.display='none';document.body.style.overflow='';SLQ.sess=null;};
function slqRender(){
  if(SLQ._tmr){clearInterval(SLQ._tmr);SLQ._tmr=null;}
  var b=slqBox();var s=SLQ.sess;var C=['#e21b3c','#1368ce','#6D28D9','#26890c'];var SH=['▲','◆','●','■'];
  var close='<div style="text-align:right;padding:10px 16px"><button onclick="SLQ.close()" style="background:#ffffff22;color:#fff;border:0;border-radius:8px;padding:6px 12px;cursor:pointer">✕ '+LT({zh:'離開',cn:'离开',en:'Leave',vi:'Thoát'})+'</button></div>';
  if(!s){b.innerHTML=close+'<div style="text-align:center;padding:40px">'+LT({zh:'比賽已結束或找不到。',cn:'比赛已结束或找不到。',en:'This game has ended or cannot be found.',vi:'Cuộc thi đã kết thúc hoặc không tìm thấy.'})+'</div>';return;}
  var body='';
  if(s.status==='lobby'){body='<div style="text-align:center;padding:44px"><div style="font-size:48px;margin-bottom:10px">🎮</div><div style="font-size:22px;font-weight:700">'+LT({zh:'已加入！',cn:'已加入！',en:'You are in!',vi:'Đã vào phòng!'})+'</div><div style="opacity:.75;margin-top:8px">'+LT({zh:'代碼',cn:'代码',en:'Code',vi:'Mã'})+' '+esc(s.code||'')+'　·　'+LT({zh:'等老師開始…',cn:'等老师开始…',en:'waiting for the teacher to start…',vi:'đang chờ giáo viên bắt đầu…'})+'</div></div>';}
  else if(s.status==='q'||s.status==='reveal'){
    var q=s.q||{};var qi=s.qi;var my=SLQ.answered[qi];var rev=s.status==='reveal';var correct=s.reveal;
    if(!rev){
      if(my==null){var tl=(s.time_limit||20);var remain=Math.max(0,tl-(Date.now()-(s.q_start||Date.now()))/1000);
        if(remain<=0){body='<div style="text-align:center;padding:50px"><div style="font-size:44px">⏰</div><div style="font-size:22px;font-weight:700;margin-top:10px">'+LT({zh:'時間到！',cn:'时间到！',en:'Time is up!',vi:'Hết giờ!'})+'</div><div style="opacity:.7;margin-top:6px">'+LT({zh:'等老師公布答案…',cn:'等老师公布答案…',en:'waiting for the answer…',vi:'đang chờ giáo viên công bố đáp án…'})+'</div></div>';}
        else{SLQ._tmr=setInterval(slqRender,250);body='<div style="padding:16px;max-width:700px;margin:0 auto"><div style="display:flex;justify-content:space-between;align-items:center"><span style="opacity:.7">'+LT({zh:'第 '+(qi+1)+' 題',cn:'第 '+(qi+1)+' 题',en:'Question '+(qi+1),vi:'Câu '+(qi+1)})+'</span><span style="font-weight:800;color:#ffd166;font-size:24px">⏱ '+Math.ceil(remain)+'</span></div><div style="font-size:22px;font-weight:700;margin:14px 0;white-space:pre-line;line-height:1.5">'+esc(q.t||'')+'</div><div style="display:grid;grid-template-columns:1fr 1fr;gap:12px">'+(q.opts||[]).map(function(o,i){return '<button onclick="SLQ.answer('+i+')" style="background:'+C[i]+';color:#fff;border:0;padding:22px;border-radius:12px;font-size:20px;font-weight:700;cursor:pointer">'+SH[i]+' '+esc(o)+'</button>';}).join('')+'</div></div>';}}
      else{body='<div style="text-align:center;padding:50px"><div style="font-size:44px">'+SH[my]+'</div><div style="font-size:22px;font-weight:700;margin-top:10px">'+LT({zh:'已作答！',cn:'已作答！',en:'Answer sent!',vi:'Đã trả lời!'})+'</div><div style="opacity:.7;margin-top:6px">'+LT({zh:'等其他人和老師…',cn:'等其他人和老师…',en:'waiting for the others…',vi:'đang chờ các bạn khác và giáo viên…'})+'</div></div>';}
    } else {
      var ok=(my!=null&&my===correct);
      body='<div style="text-align:center;padding:40px"><div style="font-size:56px">'+(ok?'🎉':(my==null?'⏰':'😅'))+'</div><div style="font-size:24px;font-weight:800;margin-top:10px">'+(ok?LT({zh:'答對了！',cn:'答对了！',en:'Correct!',vi:'Chính xác!'}):(my==null?LT({zh:'沒作答',cn:'没作答',en:'No answer',vi:'Chưa trả lời'}):LT({zh:'答錯了',cn:'答错了',en:'Not quite',vi:'Chưa đúng'})))+'</div><div style="margin-top:14px;opacity:.9">'+LT({zh:'正確答案：',cn:'正确答案：',en:'Correct answer: ',vi:'Đáp án đúng: '})+''+SH[correct]+' '+esc((q.opts||[])[correct]||'')+'</div></div>';
    }
  } else if(s.status==='end'){
    body='<div style="text-align:center;padding:50px"><div style="font-size:48px">🏆</div><div style="font-size:24px;font-weight:800;margin-top:10px">'+LT({zh:'比賽結束！',cn:'比赛结束！',en:'Game over!',vi:'Kết thúc!'})+'</div><div style="opacity:.75;margin-top:8px">'+LT({zh:'看老師畫面的最終排名 😊',cn:'看老师画面的最终排名 😊',en:'See the final ranking on your teacher screen 😊',vi:'Xem bảng xếp hạng trên màn hình của giáo viên 😊'})+'</div><button onclick="SLQ.close()" style="background:#26890c;color:#fff;border:0;border-radius:12px;padding:12px 30px;margin-top:20px;cursor:pointer">完成</button></div>';
  }
  b.innerHTML=close+body;
}

/* READCUT_V814 以前這裡是 DB.list('questions')＝整個資料庫的題目全抓（幾千筆），
   現在只抓這個學生真正打得開的課。lesson_id in (...) 一次最多 10 個，所以分批。 */
async function loadMyQuestions(all,results){
  const ids=new Set();
  (all||[]).forEach(x=>{try{if(x&&!x.deleted_at&&assignedToMe(x))ids.add(x.id);}catch(_){}});
  (results||[]).forEach(r=>{if(!r)return;
    ['lesson_id','gprac_lesson','shadow_lesson','annot_lesson','wb_lesson','hwv_lesson']
      .forEach(k=>{const v=r[k];if(v&&typeof v==='string'&&v!=='__progress')ids.add(v);});});
  try{mistItems().forEach(m=>{if(m&&m.lid)ids.add(m.lid);});}catch(_){}
  const list=[...ids].filter(Boolean);
  if(!list.length)return [];
  const db=firebase.firestore();const out=[];
  for(let i=0;i<list.length;i+=10){
    const chunk=list.slice(i,i+10);
    try{const sn=await db.collection('questions').where('lesson_id','in',chunk).get();
      sn.forEach(d=>out.push(Object.assign({id:d.id},d.data())));}
    catch(e){/* 單一批失敗就跳過，不要整個同步掛掉 */}
  }
  return out;}
/* ══════ READCUT2_V975 只抓自己的課 ══════
   以前是 DB.list('lessons')＝整個資料庫的課全抓。老師有 238 課，
   學生就算只上其中 12 課，另外 226 課的課文、生詞、語法、參考答案
   還是整包下載到他的瀏覽器裡。現在改成只抓兩種：
     ① 這一課的 read_uids 裡有我（老師指派給我的）
     ② kind 是公用的那幾種（公告、班級資料、即時比賽…本來就是全班共用）
   ★ 過渡期的退路：老師還沒在後台按過「🔐 重建學生讀取名單」時，①會查到空的，
     這時候退回舊做法整包抓，學生不會突然什麼都看不到。
     等 Firestore 規則收緊以後，那條退路會被擋下來、自動失效，
     到時候這一段 if 就可以刪掉了。 */
const PUBKINDS=['announcement','classmeta','livesession','livequiz','lqassign','quiz','pron','workbook'];
async function loadLessonsForMe(){
  const u=myUid();
  const db=(window.firebase&&firebase.firestore)?firebase.firestore():null;
  if(!u||!db)return await DB.list('lessons');
  const map=Object.create(null);
  const add=(sn)=>{sn.forEach(d=>{map[d.id]=Object.assign({id:d.id},d.data());});};
  let mineOk=false;
  /* BOOTPAR_V1370 這兩個查詢互相沒有關係，本來是一個等一個，等於多花一次網路來回。
     改成同時發，回來之後照原本的順序（先我的、再公用的）塞進 map，結果一模一樣。
     用 allSettled 是為了保留原本的行為：第一個查詢失敗時 mineOk 要維持 false，
     才會走下面那條「整包抓」的退路。 */
  {const [r1,r2]=await Promise.allSettled([
     db.collection('lessons').where('read_uids','array-contains',u).get(),
     db.collection('lessons').where('kind','in',PUBKINDS).get()]);
   if(r1.status==='fulfilled'){add(r1.value);mineOk=true;}
   if(r2.status==='fulfilled'){add(r2.value);}}
  let out=Object.keys(map).map(k=>map[k]);
  const anyLesson=out.some(x=>x&&!x.kind&&!x.deleted_at);
  if(!mineOk||!anyLesson){
    try{const all=await DB.list('lessons');
      if(all.length>out.length)return all;}catch(e){}
  }
  out.sort((a,b)=>String(a.created_at||'').localeCompare(String(b.created_at||'')));
  return out;}
async function loadMine(){
  /* BOOTPAR_V1370 成績本來是等課程全部回來之後才去抓，可是它只需要 uid，
     跟課程一點關係都沒有——等於白等一次來回。提前跟課程一起發出去。
     錯誤照原本的方式往外丟（先接住避免 unhandled rejection，await 之後再丟）。 */
  const u=myUid();
  let _rErr=null;
  const pRes=(u?DB.listWhere('results','uid',u)
               :DB.list('results').then(a=>a.filter(x=>x.student_id===S.me.id)))
             .catch(e=>{_rErr=e;return [];});
  const [l,siteRows]=await Promise.all([loadLessonsForMe(),DB.list('site').catch(()=>[])]);/* READCUT2_V975 */
  S.site=(siteRows&&siteRows.length)?siteRows[siteRows.length-1]:{};
  const rAll=await pRes; if(_rErr)throw _rErr;
  S.lessons=l.filter(x=>!x.deleted_at&&x.kind!=='quiz'&&x.kind!=='announcement'&&x.kind!=='pron'&&x.kind!=='classmeta'&&x.kind!=='livesession'&&x.kind!=='livequiz'&&x.kind!=='lqassign'&&x.kind!=='workbook'&&x.kind!=='hanzitask'/* HZTASK_V1389 */&&x.kind!=='gametask'/* GAMEHW_V1553 */&&x.kind!=='writetask'/* WRITEHW_V1566 */&&x.kind!=='freehw'/* FREEHW_V1631 */);S.gameTasks=l.filter(x=>x.kind==='gametask'&&!x.deleted_at);/* GAMEHW_V1553 */S.writeTasks=l.filter(x=>x.kind==='writetask'&&!x.deleted_at);S.freeTasks=l.filter(x=>x.kind==='freehw'&&!x.deleted_at);/* FREEHW_V1631 *//* WRITEHW_V1566 */S.workbooks=l.filter(x=>x.kind==='workbook'&&!x.deleted_at).sort((a,b)=>(a.order_index||0)-(b.order_index||0));S.quizzes=l.filter(x=>x.kind==='quiz'&&!x.deleted_at);S.lqassigns=l.filter(x=>x.kind==='lqassign'&&!x.deleted_at);S.announcements=l.filter(x=>x.kind==='announcement'&&!x.deleted_at);S.prons=l.filter(x=>x.kind==='pron'&&!x.deleted_at);S.classMeta=l.find(x=>x.kind==='classmeta')||null;
  S.questions=await loadMyQuestions(l,rAll);
  splitResults(rAll);}
/* ===================== 📕 錯題本 Mistake notebook ===================== */
const MIST_STEPS=[3,7,15];
/* MISTRM_V1358 錯因標籤整組拿掉（Quinn 決定），錯題本本身照舊 */
function _mday(n){const d=new Date();d.setDate(d.getDate()+(n||0));return d.toISOString().slice(0,10);}
function mistItems(){const d=S.mistDoc;return (d&&Array.isArray(d.items))?d.items:[];}
function mistDue(){const t=_today();return mistItems().filter(x=>x&&!x.mastered&&String(x.due||'')<=t);}
function mistActive(){return mistItems().filter(x=>x&&!x.mastered);}
let _mistT=null;
async function mistSave(items){
  if(S.preview||!S.me)return;
  const payload={kind:'mistake',lesson_id:'__mistakes',uid:myUid(),student_id:S.me.id,student_name:S.me.name||'',items:items,updated_at:now()};
  try{
    const d=S.mistDoc;
    if(d&&d.id){await DB.update('results',d.id,{items:items,updated_at:payload.updated_at});Object.assign(d,payload);}
    else{const r=await DB.insert('results',payload);const id=(r&&r.id)?r.id:r;S.mistDoc=Object.assign({id},payload);}
  }catch(e){}
}
/* items: [{k,src,title,q,a,c,lid}] —— k 必須是穩定的唯一鍵 */
async function mistAdd(list){
  if(S.preview||!S.me||!list||!list.length)return;
  const cur=mistItems().slice();const byK={};cur.forEach((x,i)=>{byK[x.k]=i;});
  let changed=false;
  list.forEach(it=>{
    if(!it||!it.k)return;
    const i=byK[it.k];
    if(i==null){
      cur.push({k:it.k,src:it.src||'',title:it.title||'',q:it.q||'',a:it.a||'',c:it.c||'',lid:it.lid||'',
        tag:'',stage:0,due:_mday(MIST_STEPS[0]),added:_today(),wrong:1,mastered:false});
      changed=true;
    }else{
      const o=cur[i];o.a=it.a||o.a;o.c=it.c||o.c;o.q=it.q||o.q;o.title=it.title||o.title;
      o.wrong=(o.wrong||0)+1;
      if(o.mastered){o.mastered=false;o.stage=0;o.due=_mday(MIST_STEPS[0]);}
      changed=true;
    }
  });
  if(changed){cur.sort((a,b)=>String(a.due).localeCompare(String(b.due)));await mistSave(cur);}
}
async function mistGrade(k,ok){
  const cur=mistItems().slice();const it=cur.find(x=>x.k===k);if(!it)return;
  if(ok){
    it.stage=(it.stage||0)+1;
    if(it.stage>=MIST_STEPS.length){it.mastered=true;it.due='';it.mastered_at=_today();}
    else it.due=_mday(MIST_STEPS[it.stage]);
  }else{
    it.stage=Math.max(0,(it.stage||0)-1);
    it.due=_mday(1);it.wrong=(it.wrong||0)+1;
  }
  it.last=_today();
  await mistSave(cur);
}
function mistAnsOf(q){
  if(!q)return '';
  if(q.type==='choice')return String((q.options||[])[Number(q.answer)]||'');
  if(q.type==='order')return (q.options||[]).join('');
  if(Array.isArray(q.answer))return q.answer.join(q.type==='qa'?'\n':' / ');
  return String(q.answer==null?'':q.answer);
}
async function mistSyncPractice(){
  try{
    if(S.preview||!S.me)return;
    const have={};mistItems().forEach(x=>{have[x.k]=1;});
    const add=[];
    (wrongQuestions()||[]).forEach(q=>{
      const k='pr:'+q.id;if(have[k])return;
      let a='';
      for(const r of (S.results||[])){const v=(r.answers||{})[q.id];if(v!=null&&v!==''){a=swAnsText(v);break;}}
      add.push({k,src:'prac',title:lessonTitleOf(q.lesson_id)||'課文練習',q:String(q.prompt||''),a:String(a||''),c:mistAnsOf(q),lid:q.lesson_id||''});
    });
    if(add.length)await mistAdd(add);
  }catch(e){}
}
/* ---- 從作業簿抓出答錯的題 ---- */
function wbWrongList(w,ans){
  const d=wbData(w),HD=(d.hand)||{},out=[];
  const _pl=x=>wbNorm(x).toLowerCase().replace(/[’'‘]/g,"'").replace(/[.,?!;:，。？！；：、]/g,'');
  const _zh=x=>wbNorm(x).replace(/[，。？！；：、,.?!;:\s]/g,'');
  const base='wb:'+w.id+':';
  const T=(w.wb_name||w.title||'作業簿');
  const push=(sec,n,q,a,c)=>{out.push({k:base+sec+':'+n,src:'wb',title:T,q:String(q||''),a:String(a||''),c:String(c||''),lid:w.id});};
  (d.tone||[]).forEach(q=>{if(!q.ans||HD.tone)return;const v=(ans.tone||{})[q.n];if(_pl(v)!==_pl(q.ans))push('tone',q.n,'標聲調：'+(q.py||''),v,q.ans);});
  (d.pron||[]).forEach(q=>{if(!q.ans)return;const v=(ans.pron||{})[q.n];if(String(v||'').trim().toLowerCase()!==String(q.ans).trim().toLowerCase())push('pron',q.n,'選出發音：'+(q.w||q.hz||q.n),v,q.ans);});
  (d.mcq||[]).forEach(q=>{if(!q.ans)return;const v=(ans.mcq||{})[q.n];if(String(v||'').toUpperCase()!==String(q.ans).toUpperCase())push('mcq',q.n,q.q||('聽對話 '+q.n),v,q.ans);});
  (d.tf||[]).forEach(q=>{if(!q.ans)return;const v=(ans.tf||{})[q.n];if(String(v||'').trim().toUpperCase()!==String(q.ans).trim().toUpperCase())push('tf',q.n,q.q||('判斷 '+q.n),v,q.ans);});
  (d.hz||[]).forEach(q=>((q.lines)||[]).forEach((ln,i)=>{if(!ln.ans||HD.hz)return;const key=q.n+'-'+i;const v=(ans.hz||{})[key];if(_zh(v)!==_zh(ln.ans))push('hz',key,ln.py||ln.q||('寫漢字 '+key),v,ln.ans);}));
  (d.ord||[]).forEach(q=>{if(!q.ans||HD.ord)return;const v=(ans.ord||{})[q.n];if(_zh(v)!==_zh(q.ans))push('ord',q.n,'重組：'+(q.q||q.words||''),v,q.ans);});
  (((d.g7||{}).groups)||[]).forEach(g=>(g.items||[]).forEach(it=>{
    if(!it.ans||HD.g7||/^（參考）|^\(參考\)/.test(String(it.ans).trim()))return;
    const key=g.k+'-'+it.n;const v=(ans.g7||{})[key];
    if(_zh(v)!==_zh(it.ans))push('g7',key,it.q||it.t||('語法 '+key),v,it.ans);}));
  ((d.cloze||{}).keys||[]).forEach(k2=>{if(!k2.ans)return;const v=(ans.cloze||{})[k2.n];if(wbNorm(v)!==wbNorm(k2.ans))push('cloze',k2.n,'填空 '+k2.n,v,k2.ans);});
  (((d.read||{}).qs)||[]).forEach(q=>{if(!q.ans)return;const v=(ans.read||{})[q.n];if(v!==q.ans)push('read',q.n,q.q||('閱讀 '+q.n),v,q.ans);});
  (d.listen||[]).forEach(q=>{if(!q.ans)return;const v=(ans.listen||{})[q.n];if(v!==q.ans)push('listen',q.n,q.q||('聽力 '+q.n),v,q.ans);});
  return out;
}
function splitResults(rAll){rAll=rAll||[];S.mistDoc=rAll.find(x=>x.kind==='mistake')||null;S.acts=rAll.filter(x=>x.kind==='act');S.results=rAll.filter(x=>x.kind!=='mistake'&&x.kind!=='sentence'&&x.kind!=='quizresult'&&x.kind!=='discussion'&&x.kind!=='shadow'&&x.kind!=='note'&&x.kind!=='annot'&&x.kind!=='gprac'&&x.kind!=='hwv'&&x.kind!=='wb'&&x.kind!=='lqp'&&x.kind!=='wt'&&x.kind!=='fhw'&&x.kind!=='review'&&x.kind!=='act'&&x.kind!=='leavereq'&&x.kind!=='payproof');S.payproofs=rAll.filter(x=>x.kind==='payproof');/* PAYPROOF_V2046 */S.leavereqs=rAll.filter(x=>x.kind==='leavereq');/* LEAVEREQ_V1204 */S.reviews=rAll.filter(x=>x.kind==='review');S.sentences=rAll.filter(x=>x.kind==='sentence');S.quizResults=rAll.filter(x=>x.kind==='quizresult');S.discussions=rAll.filter(x=>x.kind==='discussion');S.shadows=rAll.filter(x=>x.kind==='shadow');S.notes=rAll.filter(x=>x.kind==='note');S.annots=rAll.filter(x=>x.kind==='annot');S.gpracs=rAll.filter(x=>x.kind==='gprac');S.hwvs=rAll.filter(x=>x.kind==='hwv');S.wbdocs=rAll.filter(x=>x.kind==='wb');S.lqps=rAll.filter(x=>x.kind==='lqp');S.wts=rAll.filter(x=>x.kind==='wt');S.fhws=rAll.filter(x=>x.kind==='fhw');/* FREEHW_V1631 *//* WRITEHW_V1566 */}
function hwvDocOf(lid,word){return (S.hwvs||[]).find(x=>x.hwv_lesson===lid&&x.hwv_word===word)||null;}
function sentDocOf(lid){return (S.sentences||[]).find(x=>x.sent_lesson===lid)||null;}
function discDocOf(lid){return (S.discussions||[]).find(x=>x.disc_lesson===lid)||null;}
function gpracDocOf(lid){return (S.gpracs||[]).find(x=>x.gprac_lesson===lid)||null;}
function gpLab(k){const M={submit:{zh:'✅ 送出語法練習給老師批改',cn:'✅ 送出语法练习给老师批改',en:'✅ Submit grammar practice to teacher',vi:'✅ Nộp bài luyện ngữ pháp cho giáo viên'},resend:{zh:'重新送出給老師',cn:'重新送出给老师',en:'Re-submit to teacher',vi:'Nộp lại cho giáo viên'},sent:{zh:'📨 已送出，等老師批改',cn:'📨 已送出，等老师批改',en:'📨 Submitted — waiting for teacher',vi:'📨 Đã nộp — chờ giáo viên'},graded:{zh:'💬 老師已批改',cn:'💬 老师已批改',en:'💬 Teacher has graded',vi:'💬 Giáo viên đã chấm'},myans:{zh:'你的答案',cn:'你的答案',en:'Your answer',vi:'Câu trả lời của bạn'},noans:{zh:'（未作答）',cn:'（未作答）',en:'(no answer)',vi:'(chưa trả lời)'},empty:{zh:'請先作答再送出',cn:'请先作答再送出',en:'Please answer first',vi:'Vui lòng trả lời trước'},psubmit:{zh:'📤 送出這個語法的練習',cn:'📤 送出这个语法的练习',en:'📤 Submit this grammar set',vi:'📤 Nộp phần ngữ pháp này'},psent:{zh:'✓ 已送出（可再更新）',cn:'✓ 已送出（可再更新）',en:'✓ Sent (can resend)',vi:'✓ Đã nộp (có thể nộp lại)'},submitAll:{zh:'✅ 一併送出全部語法練習',cn:'✅ 一并送出全部语法练习',en:'✅ Submit all grammar practice',vi:'✅ Nộp tất cả bài luyện ngữ pháp'},recall:{zh:'↩ 撤回',cn:'↩ 撤回',en:'↩ Withdraw',vi:'↩ Thu hồi'},recalled:{zh:'已撤回，可以繼續修改後再送出',cn:'已撤回，可以继续修改后再送出',en:'Withdrawn — you can edit and resubmit',vi:'Đã thu hồi — có thể sửa và nộp lại'}};const o=M[k]||{};return o[S.lang]||o.zh||'';}
function gpAnsText(q,resp){if(resp==null||resp==='')return '';
  if(q.type==='choice'){const o=(q.options||[])[Number(resp)];return o?stripOptLabel(o):String(resp);}
  if(q.type==='fill')return Array.isArray(resp)?resp.filter(x=>x!=null&&String(x).trim()!=='').join(' / '):String(resp);
  if(q.type==='qa')return String(resp);
  if(q.type==='opt')return (resp||[]).map(r=>{if(r&&r.t!=null)return String(r.t);if(r&&Array.isArray(r.s))return r.s.map(j=>{const o=(q.options||[])[j];return o?stripOptLabel(o):j;}).join('、');return '';}).filter(Boolean).join('｜');
  if(q.type==='order')return Array.isArray(resp)?resp.join(''):String(resp);
  if(q.type==='match')return Array.isArray(resp)?resp.join('、'):String(resp);
  if(q.type==='write'||(q.type==='fill'&&q.input_mode==='write'))return '（手寫）';
  return String(resp);}
/* 本課完成度：依「學生已作答的語法練習 ＋ 問題與討論」占全部可作答題目的比例 */
function lessonAnsweredStats(l){
  const gpqs=questionsOf(l.id).filter(q=>q.bank!=='hw'&&!isRefItem(q));
  const gdoc=gpracDocOf(l.id);const gans=(gdoc&&gdoc.answers)||{};
  /* 選項欄裡面有幾個小題就算幾題（一組 a~f 底下三小題 = 三題） */
  let gTotal=0,gDone=0;
  gpqs.forEach(q=>{const a=gans[q.id];
    if(q.type==='opt'&&(q.items||[]).length){const arr=Array.isArray(a)?a:[];
      (q.items||[]).forEach((it,i)=>{gTotal++;const v=arr[i];
        if(v&&((Array.isArray(v.s)&&v.s.length)||(v.t!=null&&String(v.t).trim()!=='')))gDone++;});
      return;}
    gTotal++;if(a!=null&&String(swAnsText(a)).trim()!=='')gDone++;});
  const ddoc=discDocOf(l.id);const dans=(ddoc&&ddoc.answers)||{};
  let dTotal=0,dDone=0;lessonDialogues(l).forEach((d,di)=>{(d.discussion||'').split('\n').map(s=>s.trim()).filter(Boolean).forEach((q,qi)=>{dTotal++;const a=dans[di+'_'+qi];if(a!=null&&String(a).trim()!=='')dDone++;});});
  const total=gTotal+dTotal,done=gDone+dDone;
  return {total,done,pct:total?Math.round(done/total*100):0};
}
/* STARTPRAC_V813 課的最上面給一個入口，按了直接跳到第一個還沒寫完的語法練習 */
/* V1456 已停用：功能搬進 gpracBarHtml 那一塊了，這個函式沒有人再呼叫。
   留著是因為想把它放回頁首很容易——把 renderLesson 的 gpracBarHtml(l) 換回 startPracBar(l) 就好。 */
function startPracBar(l){
  try{
    const st=lessonAnsweredStats(l);
    if(!st||!st.total)return '';
    const full=st.done>=st.total;
    if(full)return '';
    const lab=st.done>0
      ? LT({zh:'繼續作答',cn:'继续作答',en:'Continue',vi:'Làm tiếp'})
      : LT({zh:'開始作答',cn:'开始作答',en:'Start practice',vi:'Bắt đầu làm bài'});
    const left=st.total-st.done;
    const sub=LT({zh:'還有 '+left+' 題',cn:'还有 '+left+' 题',en:left+' left',vi:'còn '+left+' câu'});
    return `<div class="lesson-block startprac-row">
      <button class="btn btn-accent" data-act="goPrac" data-id="${esc(l.id)}">✏️ ${lab}</button>
      <span class="hint startprac-sub">${sub}</span></div>`;
  }catch(_){return '';}
}
function gpracBarHtml(l){
  const st=lessonAnsweredStats(l);
  if(!st.total)return '';
  const full=st.pct>=100;
  const col=full?'#1F6A54':(st.pct>=50?'#1E4C86':'#A33227');
  const ttl=S.lang==='en'?'Lesson progress':(S.lang==='vi'?'Tiến độ bài học':'本課完成度');
  const unit=S.lang==='en'?'answered':(S.lang==='vi'?'câu đã làm':'題已完成');
  const doneMsg=full?(S.lang==='en'?'🎉 All done!':(S.lang==='vi'?'🎉 Hoàn thành!':'🎉 這一課都做完了！')):'';
  /* STARTPRAC_V1456 原本單獨放在頁首的「✏️ 開始作答」收進來，數字就只會出現一次。
     已經全部寫完就不出現這顆（沒有地方可以跳）。 */
  const goBtn=full?'':('<button class="btn btn-accent btn-sm" data-act="goPrac" data-id="'+esc(l.id)+'" style="flex:none">✏️ '
      +esc(st.done>0?LT({zh:'繼續作答',cn:'继续作答',en:'Continue',vi:'Làm tiếp'})
                    :LT({zh:'開始作答',cn:'开始作答',en:'Start practice',vi:'Bắt đầu làm bài'}))+'</button>');
  return `<div class="lesson-block"><div style="display:flex;justify-content:space-between;align-items:center;font-size:14px;margin-bottom:6px"><b>📊 ${ttl}</b><span style="color:${col};font-weight:800;font-size:17px">${st.pct}%</span></div>
    <div style="height:12px;background:var(--line,#DCE5F0);border-radius:99px;overflow:hidden"><div style="height:100%;width:${st.pct}%;background:${col};border-radius:99px;transition:width .35s"></div></div>
    <div style="margin-top:7px;display:flex;align-items:center;gap:10px;flex-wrap:wrap">
      <span class="hint" style="margin:0">${st.done} / ${st.total} ${unit}${doneMsg?'　'+doneMsg:''}</span>
      <span style="flex:1"></span>${goBtn}</div></div>`;
}
function shadowDocOf(lid,di){return (S.shadows||[]).find(x=>x.shadow_lesson===lid&&x.shadow_di===di)||null;}

/* ============ theme / chrome ============ */
function applyTheme(){document.body.classList.toggle('dark',S.theme==='dark');document.body.classList.remove('fs-lg','fs-xl');
  if(S.fs==='lg')document.body.classList.add('fs-lg');if(S.fs==='xl')document.body.classList.add('fs-xl');}
/* LANGMENU_V1020 跟教師端同一個樣子：一顆「🌐 目前語言」，按下去展開清單。 */
function langNameOf(c){const f=LANGS.find(x=>x[0]===c);return f?f[1]:LANGS[0][1];}
function langsHTML(){
  const c=S.lang||'zh';
  return `<div class="lang-wrap">`
    +`<button type="button" class="lang-btn" data-act="langOpen" aria-haspopup="listbox" aria-expanded="false" title="${esc(langNameOf(c))}"><svg class="lg-ic" viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18"/><path d="M12 3a15 15 0 0 1 0 18 15 15 0 0 1 0-18Z"/></svg><span class="lgn">${esc(langNameOf(c))}</span></button>`
    +`<div class="lang-menu" hidden role="listbox">`
    +LANGS.map(([v,n])=>`<button type="button" role="option" aria-selected="${v===c?'true':'false'}" data-act="setLang" data-id="${v}" class="${v===c?'on':''}">${esc(n)}</button>`).join('')
    +`</div></div>`;}
function menuHTML(){return `<button class="btn btn-ghost" type="button" style="width:100%;justify-content:flex-start;padding:9px 10px;margin-bottom:10px;font-size:14px;border:1px solid var(--line,#DCE5F0);border-radius:10px" data-act="openProfile">👤 ${t('profile')}</button><h4>${t('settings')}</h4>
  <div class="row"><span>🌙 ${t('dark')}</span><button class="switch ${S.theme==='dark'?'on':''}" data-act="toggleDark" aria-label="dark"></button></div>
  <div><div style="font-size:12px;color:var(--muted);margin-bottom:6px">🔠 ${t('fontsize')}</div>
  <div class="seg-mini">${[['std',t('fsS')],['lg',t('fsL')],['xl',t('fsX')]].map(([v,l])=>`<button data-act="setFs" data-id="${v}" class="${S.fs===v?'on':''}">${l}</button>`).join('')}</div></div>`;}
function applyChrome(){
  /* STUCHR_V1374 掃出來：越南文模式下整個學生端只剩兩處中文，而且每一頁都看得到。
     ① 招牌 —— config.js 的 APP_NAME 是「QNA CHINESE 學習平台」，不管切到哪一種語言
        都照原樣印出來。副標 #app-sub 本來就會翻（學習者平台／Nền tảng học viên／
        Learner platform），所以招牌只要留品牌名就好，中文尾巴在非中文介面下拿掉。
        不動 config.js——那是她的設定檔，而且中文介面要維持原樣。
     ② 頁尾 —— 寫死在 HTML 裡，從來沒有人翻它。改成跟副標同一個字典 key。
     教師後台 V1361 已經是「招牌＝QNA CHINESE、副標另外寫」，這樣兩邊也一致。 */
  /* BRAND_V1458 Quinn：「學生頁招牌重複」。招牌印「QNA CHINESE 學習平台」，
     底下副標又印「學習者平台」——同一句話講兩次。V1374 那次只有非中文介面
     把中文尾巴拿掉，中文介面維持原樣，所以中文的學生一直看到兩次。
     現在四種語言一致：招牌只有品牌名，平台名交給副標。config.js 不動。 */
  let _nm=window.APP_NAME||'QNA CHINESE 學習平台';
  _nm=String(_nm).replace(/\s*(學習者平台|學習平台|学习者平台|学习平台)\s*$/,'').trim()||'QNA CHINESE';
  $('#app-name').textContent=_nm;
  $('#app-sub').textContent=t('sub');
  try{const _f=document.getElementById('foot-note');
    if(_f)_f.textContent='QNA CHINESE · '+t('sub');/* BRAND_V1441 全站都是大寫，只有這一行是 QNA Chinese */}catch(e){}
  $('#langs').innerHTML=langsHTML();
  $('#menu').innerHTML=menuHTML();
  $('#btn-logout').textContent=t('logout');
  /* STUVI_V993 全形逗號只有中文用；越南文和英文要用半形逗號加空白 */
  const _sep=((S.lang==='zh'||S.lang==='cn')?'，':', ');
  $('#me-name').textContent=t('hello')+_sep+(S.me?S.me.name:'');
  try{$('.who').title=$('#me-name').textContent;}catch(e){}/* TBFIX_V1263 名字太長被切掉時，滑過去看得到全名 */
  const _rf=document.getElementById('btn-sync');if(_rf)_rf.title=t('refresh');
  const av=$('#me-avatar');if(S.me){av.textContent=avEmoji(S.me);av.classList.add('emo');av.style.background=avColor(S.me.name);}
}

/* ============ 登入頁 ============ */
function renderGate(){
  /* NOREG_V1 自學會員註冊關掉時（後台「學生看得到什麼」），登入頁不出現「免費註冊」 */
  if(!S.regOn&&S.authTab==='reg'){S.wantReg=1;S.authTab='login';}
  const tab=S.authTab;
  const natOpts=NATKEYS.map((k,i)=>`<option value="${i===0?'':t(k)}">${t(k)}</option>`).join('');
  let form='';
  if(tab==='login'){form=`
    <div class="field"><label>${t('loginEmail')}</label><input id="li-email" type="email" autocomplete="username"></div>
    <div class="field"><label>${t('password')}</label><input id="li-pw" type="password" autocomplete="current-password">
      <!-- GATE_V996 教師端本來就有「顯示密碼」，學生端補上，兩邊一樣 -->
      <label style="display:flex;align-items:center;gap:6px;font-size:13px;color:var(--muted);margin-top:8px;cursor:pointer;font-weight:400"><input type="checkbox" id="li-pw-show" style="width:auto;margin:0" onclick="var p=document.getElementById('li-pw');if(p)p.type=this.checked?'text':'password';"> ${esc(t('showPw'))}</label></div>
    <div class="err" id="g-err"></div>
    <button class="btn btn-primary" style="width:100%" data-act="doLogin">${t('doLogin')}</button>`;}
  else if(tab==='reg'){/* OCREG_V1258 自學會員自己註冊 ／ AUTHTAB_V1259 版面 */
    const perk=(x)=>`<div class="auth-perk"><i>✓</i><span>${x}</span></div>`;
    form=`
    <div class="field"><label>${LT({zh:'你的名字',cn:'你的名字',en:'Your name',vi:'Tên của bạn'})}</label>
      <input id="rg-name" type="text" autocomplete="name"></div>
    <div class="field"><label>${t('loginEmail')}</label>
      <input id="rg-email" type="email" autocomplete="email"></div>
    <div class="field"><label>${t('password')}<span class="hint-sm">${LT({zh:'至少 6 碼',cn:'至少 6 位',en:'at least 6 characters',vi:'ít nhất 6 ký tự'})}</span></label>
      <input id="rg-pw" type="password" autocomplete="new-password"></div>
    <div class="err" id="g-err"></div>
    <button class="btn btn-primary" style="width:100%;padding-top:12px;padding-bottom:12px;font-size:15px" data-act="doReg">${LT({zh:'免費註冊',cn:'免费注册',en:'Sign up free',vi:'Đăng ký miễn phí'})}</button>
    `;/* NOPERK_V2107 Quinn：註冊下面「影片課程…」「生詞表和練習題…」兩行不用出現 */}
  else{form=`
    <div class="field"><label>${t('loginEmail')}</label><input id="rs-email" type="email"></div>
    <div class="err" id="g-err"></div>
    <button class="btn btn-primary" style="width:100%" data-act="doReset">${t('doReset')}</button>
    <div class="notice" style="margin-top:14px">${t('resetHint')}</div>
    <button class="btn btn-ghost" style="width:100%;margin-top:8px" data-act="authTab" data-id="login">${t('backLogin')}</button>`;}
  /* OCREG_V1258 登入／免費註冊兩個分頁 */
  /* AUTH3_V1353 Quinn：「登入那邊不要變成兩種分開的，跟免費註冊放一起，可以切換」。
     本來官網的「登入」是一個下拉選單，裡面三條各自連到不同地方；
     現在改成一個入口進到這裡，三種身分在同一排切換。
     老師登入是另一個檔案（teacher.html），所以那一顆是連結不是分頁，
     但長相跟旁邊兩顆一致，按下去直接過去。 */
  const tabs=(tab==='reset')?'':`<div class="auth-tabs auth-tabs-3">
    <button data-act="authTab" data-id="login" class="${tab!=='reg'?'on':''}">${LT({zh:'學生登入',cn:'学生登入',en:'Student',vi:'Học viên'})}</button>
    ${S.regOn?`<button data-act="authTab" data-id="reg" class="${tab==='reg'?'on':''}">${LT({zh:'免費註冊',cn:'免费注册',en:'Sign up free',vi:'Đăng ký'})}</button>`:''}
    <a href="teacher.html" class="at-teacher">${LT({zh:'老師登入',cn:'老师登入',en:'Teacher',vi:'Giáo viên'})}</a>
  </div>`;
  $('#gate').innerHTML=`<div class="login-card">
    <div class="langs" style="margin:0 auto 16px">${langsHTML()}</div>
    <a class="gate-home" href="index.html" title="${LT({zh:'回官網',cn:'回官网',en:'Back to website',vi:'Về trang chủ'})}"><div class="brand-badge">Q</div><h1>QNA CHINESE</h1></a>
    <p class="sub">${t('sub')}</p>
    ${tabs}${form}
    ${S.gateFix?`<div class="notice" style="margin-top:12px;text-align:left">${LT({
        zh:'這個 Email 已經有登入帳號，但還沒有會員資料。如果你是來看線上課的，按下面這顆就好。',
        cn:'这个 Email 已经有登录账号，但还没有会员资料。如果你是来看在线课的，按下面这颗就好。',
        en:'This email has a login but no member profile yet. If you came for the online lessons, tap the button below.',
        vi:'Email này đã có tài khoản nhưng chưa có hồ sơ hội viên. Nếu bạn vào xem khoá học online, hãy bấm nút dưới đây.'})}</div>
      <button class="btn btn-primary" style="width:100%;margin-top:10px" data-act="memFix">${LT({
        zh:'建立我的線上課會員資料',cn:'创建我的在线课会员资料',
        en:'Create my member profile',vi:'Tạo hồ sơ hội viên'})}</button>`:''}
    ${tab==='login'?`<button class="btn btn-ghost" style="margin-top:14px;font-size:13px" data-act="authTab" data-id="reset">${t('reset')}</button>`:''}
    <!-- V2087 Quinn：「最下面本平台什麼的，拿掉，不要廢話那麼多」 -->
  </div>`;
}

/* ============ 區塊導覽 ============ */
/* NAVIC_V1269 分頁列本來用彩色 emoji（ℹ️ 是藍方塊、📈 是紅線圖），
   跟上排新的線條圖示擺在一起很不搭。改成同一套線條圖，顏色跟著分頁走。 */
const NAVIC={
 home:'<path d="M3 10.5 12 3l9 7.5"/><path d="M5.5 9.7V20h13V9.7"/><path d="M9.8 20v-5.8h4.4V20"/>',
 content:'<path d="M4 4.6h5.5A2.5 2.5 0 0 1 12 7.1V20a2.4 2.4 0 0 0-2.5-1.6H4Z"/><path d="M20 4.6h-5.5A2.5 2.5 0 0 0 12 7.1V20a2.4 2.4 0 0 1 2.5-1.6H20Z"/>',
 work:'<path d="M4.5 19.5h3.6L19 8.6a1.9 1.9 0 0 0-2.7-2.7L5.2 16.8Z"/><path d="m14.6 7.6 2.7 2.7"/>',
 wrong:'<circle cx="12" cy="12" r="8.6"/><path d="m9.3 9.3 5.4 5.4M14.7 9.3l-5.4 5.4"/>',
 grades:'<path d="M4.5 20v-8M10 20V4.6M15.5 20v-5.4M21.5 20h-19"/>',
 info:'<circle cx="12" cy="12" r="8.6"/><path d="M12 11.2v5"/><path d="M12 7.9h.01"/>',
 oc:'<rect x="3" y="5" width="18" height="14" rx="2.6"/><path d="m10.4 9.4 4.6 2.6-4.6 2.6Z"/>',
 mine:'<path d="M4.5 20v-8M10 20V4.6M15.5 20v-5.4M21.5 20h-19"/>',
 acct:'<circle cx="12" cy="12" r="8.6"/><path d="M12 11.2v5"/><path d="M12 7.9h.01"/>'};
function navIc(k){const b=NAVIC[k];
  return b?('<span class="ic"><svg class="nv-svg" viewBox="0 0 24 24" aria-hidden="true">'+b+'</svg></span>'):'';}
function renderNav(){
  const wrong=wrongQuestions().length;
  /* WORKN_V1014 本來只算「有題目的課」，畫面上卻還有作業簿、小考、題庫，
     數字跟看到的東西對不起來。改成算「還沒做完的全部」。 */
  const works=(function(){
    let n=0;
    try{
      myLessons().forEach(l=>{if(!answerableOf(l.id).length)return;
        const r=resultOf(l.id); if(!(r&&r.status==='done'))n++;});
      /* 作業簿：還沒開始、或還在寫的才算；送出去等批改的，學生那一頭已經做完了 */
      myWorkbooks().forEach(w=>{const d=wbDocOf(w.id);
        if(!d||d.status==='draft')n++;});
      (S.quizzes||[]).forEach(qz=>{if(!assignedToMe(qz))return;
        if(!(S.quizResults||[]).some(x=>x&&x.quiz_id===qz.id))n++;});
      lqpMine().forEach(a=>{if(!lqpDoc(a.id))n++;});
    }catch(e){}
    return n;})();
  const fbN=myLessons().filter(l=>{const r=resultOf(l.id);return r&&(r.comment||(r.feedback&&Object.keys(r.feedback).length));}).length;
  const L=S.lang||'zh';
  const NL={home:{zh:'首頁',cn:'首页',en:'Home',vi:'Trang chủ'},course:{zh:'課程',cn:'课程',en:'Courses',vi:'Khoá học'}};
  const nl=k=>(NL[k][L]||NL[k].zh);
  const _md=(typeof mistDue==='function')?mistDue().length:0;
  const _mn={zh:'錯題本',cn:'错题本',en:'Mistakes',vi:'Sổ lỗi'};
  /* NOWRONG_V1402 Quinn：「要把錯題本拿掉」。
     選單這一排不再出現「📕 錯題本」。錯題本本身的程式（收錄、複習、mistDue…）
     原封不動留著，只是學生沒有入口；以後想放回來，把下面那一行的
     ['wrong','📕',(_mn[L]||_mn.zh),_md||''] 加回 items 就好。 */
  const items=[['home','🏠',nl('home'),''],['content','📚',nl('course'),''],['work','✍️',t('navWork'),works],['grades','📈',t('navGrades'),fbN||''],['info','ℹ️',t('navInfo'),'']];
  $('#snav').innerHTML=items.map(([id,ic,lb,n])=>`<button class="${S.section===id?'on':''}" data-act="section" data-id="${id}">${navIc(id)||`<span class="ic">${ic}</span>`}${esc(lb)}${n!==''&&n?`<span class="n">${n}</span>`:''}</button>`).join('');
}
/* ══════ BLANK_V1410 畫面畫不出來時，不要只剩一片空白 ══════
   Quinn：「還是當了」。這一次不是連不上（資料有載到，首頁畫得出來），
   是按下「開始上課」之後那一頁畫不出來。

   上一版 STUCK_V1405 只守「資料永遠不來」那條路，沒守「畫到一半出錯」。
   而這個程式原本完全沒有任何錯誤攔截：
     ・點擊分派是 fn(b.dataset.id,b)，沒有 try，處理函式一爆就整個沒反應；
     ・H.openLessonView 會先把 S.section 改成 'content' 再 renderSection()，
       所以 render 一爆，畫面已經切過去了、內容卻沒畫出來 → 一片空白又回不去。
   這就是「當掉」的真正長相：不是卡住，是爆掉而且沒人接。

   這裡補上接的人：render 失敗就顯示「這一頁打不開」＋真正的錯誤訊息
   ＋「回首頁」「重新載入」兩顆鈕。錯誤訊息印出來，下次她截圖我就知道是哪一行。 */
var _BLANK_BUSY=false;
function blankErrHtml(err){
  var msg='';try{msg=String((err&&(err.message||err))||'').slice(0,200);}catch(e){}
  return '<div class="empty"><div class="big">📄</div><b>這一頁打不開</b>'
   +'<div style="margin-top:8px;line-height:1.7">這一課的內容在顯示的時候出錯了。'
   +'先回首頁或重新載入試試；如果每次都這樣，把下面那行字截圖給老師。</div>'
   +'<div style="margin-top:16px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap">'
   +'<button class="btn primary" onclick="try{qnaBlankHome()}catch(e){location.reload()}" style="min-height:40px;padding:0 18px">回首頁</button>'
   +'<button class="btn" onclick="try{location.reload()}catch(e){}" style="min-height:40px;padding:0 18px">重新載入</button></div>'
   +(msg?('<div style="margin-top:12px;font-size:12px;color:#8A7E72;word-break:break-all">'+esc(msg)+'</div>'):'')
   +'</div>';
}
function showBlankErr(err){
  try{console.error('[BLANK_V1410]',err);}catch(e){}
  try{var el=document.getElementById('app-loading');if(el)el.remove();}catch(e){}
  try{var sc=document.getElementById('screen');if(sc)sc.innerHTML=blankErrHtml(err);}catch(e){}
}
function renderSection(){
  try{ return _renderSectionRaw.apply(this,arguments); }
  catch(err){ showBlankErr(err); }
}
/* 回首頁。注意：不能寫成 H.blankHome ——「const H」宣告在這支檔案更後面，
   在這裡碰它會踩到暫時死區直接 ReferenceError，整個學生端都開不起來。
   掛在 window 上，inline onclick 是點下去才解析，不受前後順序影響。 */
window.qnaBlankHome=function(){
  if(_BLANK_BUSY){ try{location.reload();}catch(e){} return; }
  _BLANK_BUSY=true;
  try{
    S.section='home'; S.openLesson=null;
    try{ if($('#screen')) $('#screen').dataset.mode=''; }catch(e){}
    _renderSectionRaw();
  }catch(e){ try{location.reload();}catch(_){} }
  finally{ _BLANK_BUSY=false; }
};
function _renderSectionRaw(){try{syncStickTop();}catch(e){}
  clearInterval(AUTOSAVE);AUTOSAVE=null;
  /* NOWRONG_V1402 錯題本沒有入口了；舊網址或殘留狀態停在這一頁的話送回首頁 */
  if(S.section==='wrong')S.section='home';
  /* OCREG_V1258 線上課會員走自己的畫面 */
  if(S.member){document.body.classList.remove('notes-active');renderMemberNav();renderMemberScreen();return;}
  if(S.preview&&S.previewLid&&(S.section==='content'||S.section==='home')){renderPreviewLesson();return;}
  document.body.classList.remove('notes-active');
  renderNav();
  const _cr=document.getElementById('crumb');if(_cr){_cr.classList.add('hide');_cr.innerHTML='';}
  ({fhw:renderFhw,home:renderHome,work:renderWork,content:renderContent,wb:renderWb,pron:renderPron,cards:renderCards,grades:renderGrades,wrong:renderWrong,info:renderInfo}[S.section]||renderHome)();
  convScreen();
}

function LT(m){const L=S.lang||'zh';return (m&&(m[L]||m.zh))||'';}
/* SECNAME_V969 課本段落名：完全等於這幾個標準名稱才翻譯，
   其他（老師自己打的標題，例如「第一課：我的夢想」）原樣印，不要亂動。 */
const SEC_NAME={
  '對話':{cn:'对话',en:'Dialogue',vi:'Hội thoại'},
  '會話':{cn:'会话',en:'Dialogue',vi:'Hội thoại'},
  '課文':{cn:'课文',en:'Text',vi:'Bài khoá'},
  '短文':{cn:'短文',en:'Passage',vi:'Đoạn văn'},
  '生詞':{cn:'生词',en:'Vocabulary',vi:'Từ vựng'},
  '語法':{cn:'语法',en:'Grammar',vi:'Ngữ pháp'},
  '練習':{cn:'练习',en:'Practice',vi:'Bài luyện'},
  '聽力':{cn:'听力',en:'Listening',vi:'Nghe hiểu'}};
function secName(t){
  const s=String(t==null?'':t).trim();
  if(!s)return s;
  const L=S.lang||'zh';
  if(L==='zh')return s;
  const hit=SEC_NAME[s];
  if(hit)return hit[L]||s;
  /* 「對話一」「對話 2」這種：拆成名稱＋序號 */
  const m=/^(對話|會話|課文|短文|生詞|語法|練習|聽力)\s*([一二三四五六七八九十]|\d{1,2})$/.exec(s);
  if(m){
    const base=SEC_NAME[m[1]];if(!base)return s;
    const num='一二三四五六七八九十'.indexOf(m[2]);
    const n=(num>=0)?(num+1):m[2];
    return (base[L]||m[1])+' '+n;
  }
  return s;}

function payCardHtml(){
  if(S.preview||!S.site||!S.me)return '';
  if(!S.me.pay_remind_on)return '';   /* 老師在教師端打開「繳費提醒」之後才會出現 */
  var s=S.site;
  var remind='';
  if(S.me.pay_remind_on){
    var rmsg=((S.me.pay_remind_msg||'')+'').trim()||LT({zh:'老師提醒您：該繳學費囉，請參考下方付款方式完成繳費，謝謝您！🙏',cn:'老师提醒您：该缴学费啰，请参考下方付款方式完成缴费，谢谢您！🙏',en:'A reminder from your teacher: tuition is due. Please use the payment details below. Thank you! 🙏',vi:'Giáo viên nhắc bạn: đã đến hạn đóng học phí, vui lòng xem thông tin thanh toán bên dưới nhé. Cảm ơn bạn! 🙏'});
    remind='<div class="pay-remind" style="background:linear-gradient(135deg,#EDE9FE,#EDE9FE);border:1.5px solid #E2CFFA;border-radius:14px;padding:12px 16px;margin:10px 0;display:flex;gap:10px;align-items:flex-start"><span style="font-size:22px">\ud83d\udcb0</span><div style="flex:1;min-width:0"><b style="color:#A33227">'+esc(LT({zh:'繳費提醒',cn:'缴费提醒',en:'Tuition reminder',vi:'Nhắc học phí'}))+'</b><div style="white-space:pre-line;font-size:14px;line-height:1.6;color:#A33227;margin-top:2px">'+esc(rmsg)+'</div></div></div>';
  }
  var acct=((S.me.pay_acct||'')+'').trim();
  var showTw=(acct==='tw'||acct==='both'),showVn=(acct==='vn'||acct==='both');
  if(showTw&&showVn&&acct!=='both'){showVn=false;}
  if(!showTw&&!showVn)return remind;
  var twq=(s.pay_tw_qr&&(''+s.pay_tw_qr).trim())||'/tw-qr.png';
  var vnq=(s.pay_vn_qr&&(''+s.pay_vn_qr).trim())||'/vn-qr.png';
  var twt=(s.pay_tw&&(''+s.pay_tw).trim())||'中國信託 (822)\n521540350634\n永和分行 (0521)';
  var vnt=(s.pay_vn&&(''+s.pay_vn).trim())||'HUYNH MY QUYEN\n8801499293\nBIDV · PGD TP Sóc Trăng';
  function blk(flag,label,qr,txt){return '<div style="text-align:center;max-width:220px"><div style="font-weight:700;margin-bottom:6px">'+flag+' '+esc(label)+'</div><img src="'+esc(qr)+'" alt="QR" style="width:190px;max-width:100%;border-radius:12px;border:1px solid #DCE5F0"><div style="font-size:13px;color:#5B6B80;margin-top:6px;line-height:1.6;white-space:pre-line">'+esc(txt)+'</div></div>';}
  var blocks=(showTw?blk('🇹🇼','台灣 · CTBC',twq,twt):'')+(showVn?blk('🇻🇳','Việt Nam · BIDV',vnq,vnt):'');
  return remind+'<details class="ann-card"'+(remind?' open':'')+' style="padding:0"><summary style="cursor:pointer;padding:13px 15px;font-weight:700;list-style:none">💳 '+esc(LT({zh:'付款方式',cn:'付款方式',en:'Payment',vi:'Thanh toán'}))+' <span style="font-size:12px;color:#8E9CAF;font-weight:400">'+esc(LT({zh:'（需要時點開）',cn:'（需要时点开）',en:'(tap to open)',vi:'(bấm để xem)'}))+'</span></summary><div style="padding:0 14px 14px"><div class="ann-item" style="margin-bottom:6px">'+esc(LT({zh:'開啟銀行 App 掃 QR 轉帳',cn:'打开银行 App 扫 QR 转帐',en:'Open your banking app and scan the QR code',vi:'Mở app ngân hàng quét mã QR'}))+'</div><div style="display:flex;gap:18px;flex-wrap:wrap;justify-content:center;padding:4px 0 2px">'+blocks+'</div></div></details>';
}
/* ===== 待繳費用：上課記錄 × 收費 − 已繳金額 ===== */
function myTiers(){for(const g of myGroups()){const t=(classMetaOf(g)||{}).fee_tiers;
  if(Array.isArray(t)){const ts=t.filter(x=>x&&Number(x.h)>0&&x.amt!=null&&!isNaN(Number(x.amt)));if(ts.length)return ts;}}return null;}
function myFeeOf(e){
  const s0=S.me;
  const ts=_eIsGrp(s0,e)?myTiers():null;/* BOTH_V1485 一對一那幾堂不套團班級距 */
  if(ts){const h=_logHours(e);if(h!=null){const m=ts.find(x=>Math.abs(Number(x.h)-h)<0.01);if(m)return Number(m.amt);}}
  const s=S.me;const _tu=_eTuition(s,e);
  if(!s||_tu==null||_tu==='')return null;
  const t=Number(_tu);if(isNaN(t))return null;
  if(!_eHourly(s,e))return t;/* UNIT2_V1486 */
  const h=_logHours(e);return h==null?t:Math.round(t*h*100)/100;}
function myIsGroup(){return (S.me&&S.me.class_type)==='團班';}
/* 團班請假照樣收費（課還是開了）；一對一請假不收 */
function myChargeable(e){if(!e||!e.date||e.free)return false;
  return _eIsGrp(S.me,e)||e.status!=='leave';}/* BOTH_V1485 */
/* 給「合併帳戶」用：可以算別人的費用，不只算 S.me */
function _tiersFor(s){const gs=Array.isArray(s&&s.groups)?s.groups:[];
  for(const g of gs){const t=(classMetaOf(g)||{}).fee_tiers;
    if(Array.isArray(t)){const ts=t.filter(x=>x&&Number(x.h)>0&&x.amt!=null&&!isNaN(Number(x.amt)));if(ts.length)return ts;}}
  return null;}
function _feeFor(s,e){const ts=_eIsGrp(s,e)?_tiersFor(s):null;/* BOTH_V1485 */
  if(ts){const h=_logHours(e);if(h!=null){const m=ts.find(x=>Math.abs(Number(x.h)-h)<0.01);if(m)return Number(m.amt);}}
  const _tu=_eTuition(s,e);
  if(!s||_tu==null||_tu==='')return null;const t=Number(_tu);if(isNaN(t))return null;
  if(!_eHourly(s,e))return t;/* UNIT2_V1486 */
  const h=_logHours(e);return h==null?t:Math.round(t*h*100)/100;}
function _chargeableFor(s,e){if(!e||!e.date||e.free)return false;
  return _eIsGrp(s,e)||e.status!=='leave';}/* BOTH_V1485 */
function billFor(s){
  if(!s)return null;
  const log=(Array.isArray(s.class_log)?s.class_log:[]).filter(e=>_chargeableFor(s,e));
  const items=[];let charge=0,unknown=0;
  log.slice().sort((a,b)=>String(a.date||'').localeCompare(String(b.date||''))).forEach(e=>{
    const f=_feeFor(s,e);if(f==null){unknown++;return;}
    charge+=f;items.push({who:s.name||'',date:e.date,start:e.start||'',end:e.end||'',h:_logHours(e),fee:f,leave:e.status==='leave'});});
  /* CUR_MIX_V42 用兩種幣別繳費時不能直接相加：只有同幣別、或老師填了換算金額(conv)的才抵 */
  const bcur=(s&&s.currency)||(((s&&s.payments)||[]).slice(-1)[0]||{}).currency||'TWD';
  let paid=0;
  (Array.isArray(s.payments)?s.payments:[]).forEach(p=>{
    if(!p)return;const pc=p.currency||bcur,amt=Number(p.amount)||0;
    if(pc===bcur){paid+=amt;return;}
    const cv=Number(p.conv);if(cv>0)paid+=cv;});
  /* DUE_DONE_V41 老師標成「已處理」（優惠／不追了）的金額，學生這邊也不要再算成待繳 */
  const waived=Math.round((Number(s.fee_waived)||0)*100)/100;
  return {items,charge:Math.round(charge*100)/100,paid:Math.round(paid*100)/100,waived,
          due:Math.round((charge-paid-waived)*100)/100,unknown};}
/* 👨‍👩‍👦 合併帳戶：同一個 bill_group 的人（例如兄弟由同一位家長繳費）帳算在一起 */
function famList(){const f=S.fam;return (f&&f.members&&f.members.length>1)?f.members:null;}
function myBill(){
  const ms=famList();
  if(ms){const items=[];let charge=0,paid=0,unknown=0;
    let waived=0;
    ms.forEach(m=>{const b=billFor(m);if(!b)return;items.push(...b.items);charge+=b.charge;paid+=b.paid;unknown+=b.unknown;waived+=(b.waived||0);});
    items.sort((a,b)=>String(a.date||'').localeCompare(String(b.date||'')));
    return {items,fam:S.fam.key,charge:Math.round(charge*100)/100,paid:Math.round(paid*100)/100,waived:Math.round(waived*100)/100,
            due:Math.round((charge-paid-waived)*100)/100,unknown};}
  return billFor(S.me);}
function myCur(){const s=S.me;const ps=(Array.isArray(s&&s.payments)?s.payments:[]);
  for(let i=ps.length-1;i>=0;i--){if(ps[i]&&ps[i].currency)return ps[i].currency;}
  return (s&&s.currency)||'TWD';}
function myMoney(n){const cur=myCur();const v=Number(n)||0;
  return (cur==='VND')?((v*1000).toLocaleString('en-US')+' VND')
    :((({TWD:'NT$',USD:'US$'})[cur]||'')+v.toLocaleString('en-US'));}
function dueCardHtml(){
  if(S.preview||!S.me||!S.me.pay_remind_on)return '';
  const b=myBill();if(!b||!b.items.length)return '';   /* 還沒有上課記錄就不顯示，免得出現假的預繳餘額 */
  const L=S.lang||'zh';
  const T=({zh:{t:'待繳費用',due:'本期應繳',clear:'目前沒有待繳費用',credit:'預繳餘額',n:'堂',detail:'費用明細',hint:'依照你的上課記錄自動計算；老師登錄收款後會自動扣除。',
                head:['日期','時間','時數','金額'],paid:'已繳',all:'累計上課費用',unk:'有 %n 堂還沒設定收費，沒有算進去'},
            cn:{t:'待缴费用',due:'本期应缴',clear:'目前没有待缴费用',credit:'预缴余额',n:'堂',detail:'费用明细',hint:'依照你的上课记录自动计算；老师登录收款后会自动扣除。',
                head:['日期','时间','时数','金额'],paid:'已缴',all:'累计上课费用',unk:'有 %n 堂还没设定收费，没有算进去'},
            en:{t:'Amount due',due:'Due now',clear:'Nothing due right now',credit:'Credit balance',n:'sessions',detail:'Breakdown',hint:'Calculated from your attendance; payments your teacher records are deducted automatically.',
                head:['Date','Time','Hours','Amount'],paid:'Paid',all:'Total charged',unk:'%n session(s) have no rate set and are excluded'},
            vi:{t:'Học phí cần đóng',due:'Cần đóng',clear:'Hiện không có khoản nào cần đóng',credit:'Số dư đã đóng trước',n:'buổi',detail:'Chi tiết',hint:'Tính theo lịch sử buổi học của bạn; giáo viên ghi nhận thanh toán là tự động trừ.',
                head:['Ngày','Giờ','Số giờ','Số tiền'],paid:'Đã đóng',all:'Tổng học phí',unk:'%n buổi chưa đặt học phí nên chưa tính'}})[L]
        ||{t:'待繳費用',due:'本期應繳',clear:'目前沒有待繳費用',credit:'預繳餘額',n:'堂',detail:'費用明細',hint:'',head:['日期','時間','時數','金額'],paid:'已繳',all:'累計上課費用',unk:''};
  const lvLab=LT({zh:'請假',cn:'请假',en:'Absent',vi:'Nghỉ'});
  const hrLab=LT({zh:'小時',cn:'小时',en:'hr',vi:'giờ'});
  const rows=b.items.slice().reverse().map(it=>`<div class="due-row"><span class="due-d">${esc(it.date)}<span class="due-wd">${esc(wdLabel(it.date))}</span>${(b.fam&&it.who&&it.who!==(S.me&&S.me.name))?`<span class="due-lv">${esc(it.who)}</span>`:''}${it.leave?`<span class="due-lv">${esc(lvLab)}</span>`:''}</span>`
    +`<span class="due-t">${esc(it.start&&it.end?(it.start+'–'+it.end):'')}</span>`
    +`<span class="due-h">${it.h!=null?esc(myFmtQty(it.h)+' '+hrLab):''}</span>`
    +`<span class="due-a">${esc(myMoney(it.fee))}</span></div>`).join('');
  const head=`<div class="due-row due-head"><span class="due-d">${esc(T.head[0])}</span><span class="due-t">${esc(T.head[1])}</span><span class="due-h">${esc(T.head[2])}</span><span class="due-a">${esc(T.head[3])}</span></div>`;
  const big=(b.due>0)
    ? `<div class="due-top owe"><div><div class="due-lab">${esc(T.due)}</div><div class="due-amt">${esc(myMoney(b.due))}</div></div>
        <div class="due-sub">${esc(T.all)} ${esc(myMoney(b.charge))}　·　${esc(T.paid)} ${esc(myMoney(b.paid))}</div></div>`
    : `<div class="due-top clear"><div><div class="due-amt ok">✅ ${esc(T.clear)}</div>
        ${b.due<0?`<div class="due-lab" style="margin-top:4px">${esc(T.credit)} <b>${esc(myMoney(-b.due))}</b></div>`:''}</div>
        <div class="due-sub">${esc(T.all)} ${esc(myMoney(b.charge))}　·　${esc(T.paid)} ${esc(myMoney(b.paid))}</div></div>`;
  const unk=b.unknown?`<div class="hint" style="margin-top:6px">⚠️ ${esc(String(T.unk).replace('%n',b.unknown))}</div>`:'';
  const famNote=b.fam?`<div class="hint" style="margin-top:6px">👨‍👩‍👦 ${esc(LT({zh:'這是合併帳戶「'+b.fam+'」的合計金額（由同一位家長一起繳費）。',cn:'这是合并账户「'+b.fam+'」的合计金额（由同一位家长一起缴费）。',en:'Combined family account "'+b.fam+'" — paid together by the same payer.',vi:'Tài khoản gộp "'+b.fam+'" — do cùng một người đóng.'}))}</div>`:'';
  return `<div class="card due-card"><div class="due-h1">🧾 ${esc(T.t)}</div>${big}${famNote}
    ${b.items.length?`<details class="disc" style="margin-top:10px"><summary>${esc(T.detail)}（${b.items.length} ${esc(T.n)}）</summary><div class="due-tab">${head}${rows}</div></details>`:''}
    ${unk}</div>`;}
/* ===== 我的繳費記錄（老師登錄的收款會出現在這裡） ===== */
function payLogHtml(bare){
  if(S.preview||!S.me)return '';
  const ps=(Array.isArray(S.me.payments)?S.me.payments:[]).filter(p=>p&&(p.date||p.amount!=null)).slice()
    .sort((a,b)=>String(b.date||'').localeCompare(String(a.date||'')));
  if(!ps.length)return '';
  const L=S.lang||'zh';
  const T=({zh:{t:'我的繳費記錄',hint:'老師收到款項後會登錄在這裡，可以對照確認。',n:'筆',sess:'堂',total:'累計'},
            cn:{t:'我的缴费记录',hint:'老师收到款项后会登录在这里，可以对照确认。',n:'笔',sess:'堂',total:'累计'},
            en:{t:'My payment records',hint:'Payments your teacher has received are listed here.',n:'',sess:'sessions',total:'Total'},
            vi:{t:'Lịch sử đóng học phí',hint:'Các khoản giáo viên đã nhận sẽ hiện ở đây để bạn đối chiếu.',n:'lần',sess:'buổi',total:'Tổng'}})[L]
        ||{t:'我的繳費記錄',hint:'老師收到款項後會登錄在這裡，可以對照確認。',n:'筆',sess:'堂',total:'累計'};
  const SYM={TWD:'NT$',VND:'VND',USD:'US$'};
  const fmtM=(amt,cur)=>{cur=cur||(S.me&&S.me.currency)||'TWD';const n=Number(amt)||0;
    const v=(cur==='VND')?(n*1000).toLocaleString('en-US'):n.toLocaleString('en-US');
    return (cur==='VND')?(v+' VND'):((SYM[cur]||'')+v);};
  const sums={};ps.forEach(p=>{const c=p.currency||(S.me&&S.me.currency)||'TWD';sums[c]=(sums[c]||0)+(Number(p.amount)||0);});
  const totalTxt=Object.keys(sums).map(c=>fmtM(sums[c],c)).join(' ｜ ');
  const rows=ps.map(p=>{const cur=p.currency||(S.me&&S.me.currency)||'TWD';
    const sess=(p.sessions!=null&&p.sessions!=='')?(' <span class="badge badge-pending" style="font-size:11px">+'+esc(String(p.sessions))+' '+T.sess+'</span>'):'';
    return '<div class="dash-row" style="padding:6px 0;align-items:center;flex-wrap:wrap"><b>'+esc(p.date||'—')+'</b>'+sess
      +(p.note?'<span class="hint" style="margin-left:6px">'+esc(p.note)+'</span>':'')
      +'<span class="grow"></span><span style="color:#1F6A54;font-weight:700;white-space:nowrap">\u2705 '+esc(fmtM(p.amount,cur))+'</span></div>';}).join('');
  const inner='<div class="hint" style="margin:6px 0 2px">'+esc(T.hint)+'</div><div style="margin-top:2px">'+rows
    +'<div class="dash-row" style="padding:8px 0 2px;border-top:1px solid #DCE5F0;margin-top:4px"><b>'+esc(T.total)+'</b><span class="grow"></span><b style="color:#1E4C86">'+esc(totalTxt)+'</b></div></div>';
  if(bare)return inner;
  return '<details class="card" style="margin-bottom:12px"><summary style="cursor:pointer;font-weight:600;list-style-position:inside">\ud83e\uddfe '+esc(T.t)
    +' <span class="hint">（'+ps.length+' '+T.n+'）</span></summary>'+inner+'</details>';
}
/* ===== 檔案上傳區（老師開放才會出現） ===== */
var UPQ={},UPN={};   /* 待送出佇列（選好但還沒按送出的檔案） */
function uploadCardHtml(){
  if(S.preview||!S.me)return '';
  const areas=(Array.isArray(S.me.upload_areas)?S.me.upload_areas:[]).filter(a=>a&&a.open);
  if(!areas.length)return '';
  const mine=S.myUp||null;
  const W={pick:{zh:'選擇檔案',cn:'选择档案',en:'Choose files',vi:'Chọn tệp'},
           send:{zh:'送出給老師',cn:'送出给老师',en:'Send to teacher',vi:'Nộp cho giáo viên'},
           pend:{zh:'待送出',cn:'待送出',en:'Ready to send',vi:'Chờ nộp'},
           sent:{zh:'已送出',cn:'已送出',en:'Sent',vi:'Đã nộp'},
           none:{zh:'還沒交過任何檔案',cn:'还没交过任何档案',en:'Nothing sent yet',vi:'Chưa nộp tệp nào'},
           les:{zh:'課次（選填）',cn:'课次（选填）',en:'Lesson (optional)',vi:'Bài (tuỳ chọn)'},
           hint:{zh:'任何檔案都可以，單檔 25MB 內。選好檔案後要按「送出給老師」才算交出去。',
                 cn:'任何档案都可以，单档 25MB 内。选好档案后要按「送出给老师」才算交出去。',
                 en:'Any file type, up to 25MB each. Tap "Send to teacher" to actually submit.',
                 vi:'Mọi loại tệp, tối đa 25MB. Phải bấm "Nộp cho giáo viên" thì mới gửi đi.'},
           mine:{zh:'查看我交過的檔案',cn:'查看我交过的档案',en:'View my submitted files',vi:'Xem tệp đã nộp'}};
  const w=k=>LT(W[k]);
  const lesOpts=myLessons().map(l=>'<option value="'+esc(l.id)+'">'+esc(l.title||'')+'</option>').join('');
  const sentList=(aid)=>{if(!mine)return '';const fs=mine.filter(f=>f.area_id===aid);
    if(!fs.length)return '<div class="up-empty">'+esc(w('none'))+'</div>';
    return '<div class="up-sent">'+fs.map(f=>'<div class="up-row"><span class="up-ok">✅</span><span class="up-nm">'+esc(f.filename||'')+'</span>'
      +(f.lesson_title?'<span class="up-les">'+esc(f.lesson_title)+'</span>':'')
      +'<span class="up-sp"></span><span class="up-dt">'+esc(String(f.created_at||'').slice(0,10))+'</span></div>').join('')+'</div>';};
  const pendList=(aid)=>{const q=(UPQ[aid]||[]);
    if(!q.length)return '';
    const rows=q.map((f,i)=>'<div class="up-row up-pend"><span class="up-ic">📄</span><span class="up-nm">'+esc(f.name||'')+'</span><span class="up-sp"></span><span class="up-sz">'+(f.size>1048576?((f.size/1048576).toFixed(1)+' MB'):(Math.max(1,Math.round(f.size/1024))+' KB'))+'</span><button class="up-x" type="button" data-act="upDrop" data-id="'+esc(aid)+'::'+i+'" aria-label="remove">✕</button></div>').join('');
    return '<div class="up-queue"><div class="up-qh">'+esc(w('pend'))+' <span class="up-n">'+q.length+'</span></div>'+rows
      +'<button class="btn btn-primary up-send" type="button" data-act="upSend" data-id="'+esc(aid)+'">📤 '+esc(w('send'))+'</button>'
      +'<div class="up-st" id="up-st-'+esc(aid)+'"></div></div>';};
  const css='<style>'
    +'.up-area{padding:12px 0;border-bottom:1px dashed var(--line)}.up-area:last-of-type{border-bottom:0}'
    +'.up-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap}'
    +'.up-title{font-weight:700}'
    +'.up-row{display:flex;align-items:center;gap:8px;padding:7px 10px;border:1px solid var(--line);border-radius:9px;margin-top:6px;font-size:13.5px;background:var(--card,#fff)}'
    +'.up-row .up-nm{min-width:0;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-weight:600}'
    +'.up-row .up-sp{flex:1}'
    +'.up-row .up-sz,.up-row .up-dt{color:var(--muted);font-size:12px;flex:none}'
    +'.up-les{background:var(--accent-soft);color:var(--accent);border-radius:999px;padding:1px 8px;font-size:11.5px;flex:none}'
    +'.up-x{background:transparent;border:0;color:var(--muted);cursor:pointer;font-size:15px;line-height:1;padding:2px 4px;flex:none}'
    +'.up-x:hover{color:#A33227}'
    +'.up-queue{margin-top:8px;padding:10px 12px;border:1.5px dashed var(--accent);border-radius:11px;background:var(--accent-soft)}'
    +'.up-qh{font-weight:700;font-size:13.5px;color:var(--accent)}'
    +'.up-qh .up-n{background:var(--accent);color:#fff;border-radius:999px;padding:0 7px;font-size:11.5px}'
    +'.up-send{width:100%;margin-top:9px;padding:11px}'
    +'.up-st{font-size:12.5px;color:var(--muted);margin-top:6px;text-align:center}'
    +'.up-empty{color:var(--muted);font-size:13px;margin-top:6px}'
    +'.up-sent{margin-top:4px}'
    +'.up-hint{font-size:12px;color:var(--muted);margin-top:10px;line-height:1.7}'
    +'</style>';
  const blocks=areas.map(a=>'<div class="up-area">'
      +'<div class="up-top"><span class="up-title">📁 '+esc(a.name||'')+'</span><span class="grow"></span>'
      +'<select id="upl-les-'+esc(a.id)+'" style="max-width:160px;font-size:13px"><option value="">'+esc(w('les'))+'</option>'+lesOpts+'</select>'
      +'<label class="btn btn-sm" style="cursor:pointer">📎 '+esc(w('pick'))+'<input type="file" multiple style="display:none" onchange="H.upPick(this,\''+esc(a.id)+'\',\''+esc(a.name||'')+'\')"></label></div>'
      +pendList(a.id)+sentList(a.id)+'</div>').join('');
  return css+'<div class="ann-card"><div class="ann-h">📤 '+esc(LT({zh:'檔案上傳',cn:'档案上传',en:'File upload',vi:'Nộp tệp'}))+'</div>'
    +blocks+'<div class="up-hint">'+esc(w('hint'))+'</div>'
    +(mine?'':'<button class="btn btn-sm" style="margin-top:6px" data-act="upMine">'+esc(w('mine'))+'</button>')+'</div>';
}
function reviewCardHtml(){
  if(S.preview||!S.me)return '';
  const open=!!(S.site&&S.site.review_open==='on');
  const r=(S.reviews||[])[0];const st=r?(r.status||''):'';
  if(!open&&!r)return '';
  if(st==='approved')return '<div class="ann-card"><div class="ann-h">⭐ '+esc(LT({zh:'你的評價',cn:'你的评价',en:'Your review',vi:'Đánh giá của bạn'}))+'</div><div class="ann-item">'+esc(LT({zh:'感謝你的評價，已顯示在官網 ✓',cn:'感谢你的评价，已显示在官网 ✓',en:'Thanks! Your review is now on the website ✓',vi:'Cảm ơn bạn! Đánh giá đã hiển thị trên web ✓'}))+'</div><div class="ann-item muted" style="white-space:pre-line">'+esc(r.text||'')+'</div></div>';
  if(!open)return '<div class="ann-card"><div class="ann-h">⭐ '+esc(LT({zh:'你的評價',cn:'你的评价',en:'Your review',vi:'Đánh giá của bạn'}))+'</div><div class="ann-item">'+esc(LT({zh:'已送出，老師確認後會顯示在官網 ⏳',cn:'已送出，老师确认后会显示在官网 ⏳',en:'Submitted — it will appear once your teacher approves ⏳',vi:'Đã gửi — sẽ hiển thị sau khi giáo viên duyệt ⏳'}))+'</div></div>';
  const prev=r?esc(r.text||''):'';
  const status=st==='pending'?'<div class="ann-item">'+LT({zh:'已送出，老師確認後會顯示在官網 ⏳（可再修改）',cn:'已送出，老师确认后会显示在官网 ⏳（可再修改）',en:'Submitted — it will appear on the website once your teacher approves ⏳ (you can still edit it)',vi:'Đã gửi — giáo viên duyệt xong sẽ hiển thị trên trang web ⏳ (bạn vẫn sửa được)'})+'</div>':'<div class="ann-item">'+LT({zh:'上了幾堂課，想推薦老師嗎？寫幾句吧 🙌',cn:'上了几堂课，想推荐老师吗？写几句吧 🙌',en:'Had a few lessons? Tell others what you think 🙌',vi:'Bạn muốn giới thiệu giáo viên không? Viết vài câu nhé! 🙌'})+'</div>';
  return '<div class="ann-card"><div class="ann-h">⭐ '+esc(LT({zh:'給老師評價',cn:'给老师评价',en:'Review your teacher',vi:'Đánh giá giáo viên'}))+'</div>'+status+'<textarea id="rev-text" style="width:100%;min-height:70px;margin-top:4px" placeholder="寫下你想說的話">'+prev+'</textarea><button class="btn btn-sm btn-accent" onclick="submitReview()" style="margin-top:6px">'+(st==='pending'?'更新評價 / Cập nhật':'送出評價 / Gửi')+'</button></div>';
}
async function submitReview(){
  const el=document.getElementById('rev-text');const txt=(el&&el.value||'').trim();
  if(!txt){toast(LT({zh:'請先寫幾句',cn:'请先写几句',en:'Please write a few words',vi:'Vui lòng viết vài câu'}));return;}
  try{
    await DB.upsertResult('__review',S.me.id,{uid:myUid(),kind:'review',text:txt,name:(S.me.name||''),status:'pending',created_at:now()});
    const ex=(S.reviews||[])[0];const doc={lesson_id:'__review',student_id:S.me.id,uid:myUid(),kind:'review',text:txt,name:(S.me.name||''),status:'pending'};
    if(ex){Object.assign(ex,doc);}else{S.reviews=[doc];}
    toast(LT({zh:'已送出，謝謝你！老師確認後會顯示 🙌',cn:'已送出，谢谢你！老师确认后会显示 🙌',en:'Sent — thank you! It will show once your teacher approves 🙌',vi:'Đã gửi, cảm ơn bạn! Giáo viên duyệt xong sẽ hiển thị 🙌'}));renderSection();
  }catch(e){toast(LT({zh:'送出失敗：',cn:'送出失败：',en:'Submit failed: ',vi:'Gửi không thành công: '})+((e&&e.message)||e));}
}
function todoWbHtml(){
  const items=myWorkbooks().map(w=>{const d=wbDocOf(w.id);
    const st=d?d.status:'none';
    const les=(S.lessons||[]).find(x=>(w.lesson_id===x.id)||(((w.textbook||'')===(x.textbook||''))&&Number(w.order_index)===Number(x.order_index)));
    return {w,d,st,les};}).filter(x=>x.st!=='reviewed');
  if(!items.length)return '';
  const L=x=>{const d=x.d;
    if(!d)return '<span class="badge badge-soon">'+esc(LT({zh:'還沒開始',cn:'还没开始',en:'Not started',vi:'Chưa làm'}))+'</span>';
    if(d.status==='draft')return '<span class="badge badge-soon">'+esc(t('sDoing'))+'</span>';
    return '<span class="badge badge-pending">'+esc(LT({zh:'已送出，等批改',cn:'已送出，等批改',en:'Submitted',vi:'Đã nộp'}))+((d.score&&d.score.total)?(' '+d.score.ok+'/'+d.score.total):'')+'</span>';};
  const gb={},gorder=[];
  items.forEach(x=>{const b=((x.w.textbook||'').trim())||LT({zh:'其他',cn:'其他',en:'Other',vi:'Khác'});
    if(!gb[b]){gb[b]=[];gorder.push(b);}gb[b].push(x);});
  gorder.sort((a,b)=>String(a).localeCompare(String(b),'zh-Hant'));
  gorder.forEach(b=>gb[b].sort((a,c)=>(Number(a.w.order_index)||0)-(Number(c.w.order_index)||0)));
  const card=x=>`<div class="card" style="cursor:pointer" data-act="wbOpen" data-id="${esc(x.w.id)}">
      <div class="row-between"><b>📒 ${esc(x.w.title||'')}</b>${L(x)}</div>
      <div class="hint" style="margin-top:4px">${esc(x.w.wb_name||(x.les&&x.les.title)||'')}</div></div>`;
  return '<div class="lesson-label" style="margin-top:6px">📒 '+esc(LT({zh:'作業簿',cn:'作业簿',en:'Workbook',vi:'Sách bài tập'}))+'</div>'
   +gorder.map(b=>'<div class="wb-book-hd">📚 '+esc(b)+' <span class="wb-book-n">'+gb[b].length+'</span></div><div class="cards">'+gb[b].map(card).join('')+'</div>').join('')
   +'<div style="height:14px"></div>';
}
/* 作業提醒：逾期／快到期的橫幅 */
function dueBanner(){
  const items=[];
  try{
    myLessons().filter(l=>answerableOf(l.id).length).forEach(l=>{const r=resultOf(l.id);if(r&&r.status==='done')return;
      const di=dueInfo(l.due_date);if(di&&(di.cls==='badge-overdue'||di.cls==='badge-soon'))
        items.push({over:di.cls==='badge-overdue',t:''+(l.title||''),due:l.due_date});});
    myWorkbooks().forEach(w=>{const d=wbDocOf(w.id);if(d&&(d.status==='submitted'||d.status==='reviewed'))return;
      const di=dueInfo(w.due_date);if(di&&(di.cls==='badge-overdue'||di.cls==='badge-soon'))
        items.push({over:di.cls==='badge-overdue',t:'📒 '+(w.title||''),due:w.due_date});});
    /* DUE_V688 小考跟題庫練習本來不會出現在這條提醒裡，學生等於看不到它們快到期 */
    (S.quizzes||[]).filter(qz=>assignedToMe(qz)).forEach(qz=>{
      if((S.quizResults||[]).some(r=>r&&r.quiz_id===qz.id))return;
      const di=dueInfo(qz.due_date);if(di&&(di.cls==='badge-overdue'||di.cls==='badge-soon'))
        items.push({over:di.cls==='badge-overdue',t:'📝 '+(qz.title||''),due:qz.due_date});});
    lqpMine().forEach(a=>{if(lqpDoc(a.id))return;
      const di=dueInfo(a.due_date);if(di&&(di.cls==='badge-overdue'||di.cls==='badge-soon'))
        items.push({over:di.cls==='badge-overdue',t:'🎯 '+(a.title||''),due:a.due_date});});
  }catch(e){}
  if(!items.length)return '';
  items.sort((a,b)=>(a.over===b.over?String(a.due).localeCompare(String(b.due)):(a.over?-1:1)));
  const nOver=items.filter(x=>x.over).length;
  const L=(z,c,e,v)=>LT({zh:z,cn:c,en:e,vi:v});
  const head=nOver?L('有 '+nOver+' 份作業已經逾期了','有 '+nOver+' 份作业已经逾期了',nOver+' assignment(s) overdue','Có '+nOver+' bài đã quá hạn')
                  :L('有作業快到期了','有作业快到期了','Assignments due soon','Sắp đến hạn nộp bài');
  return `<div class="due-banner${nOver?' over':''}"><div class="db-h">${nOver?'⚠️':'⏰'} ${esc(head)}</div>
    <ul class="db-l">${items.slice(0,6).map(x=>`<li>${x.over?'<span class="db-o">'+esc(L('逾期','逾期','Overdue','Quá hạn'))+'</span>':'<span class="db-s">'+esc(L('快到期','快到期','Due soon','Sắp hạn'))+'</span>'} ${esc(x.t)}${x.due?(' <span class="db-d">'+esc(x.due)+'</span>'):''}</li>`).join('')}</ul>
    ${items.length>6?`<div class="db-m">${esc(L('還有 '+(items.length-6)+' 份…','还有 '+(items.length-6)+' 份…','+'+(items.length-6)+' more…','còn '+(items.length-6)+' bài…'))}</div>`:''}</div>`;}
function renderWork(){
  const _st=actStatus();const banner=dueBanner();
  const ls=myLessons().filter(l=>answerableOf(l.id).length);
  const myQuizzes=(S.quizzes||[]).filter(qz=>assignedToMe(qz)).sort((a,b)=>(b.created_at||'').localeCompare(a.created_at||''));
  const quizCard=myQuizzes.length?('<div class="lesson-label" style="margin-top:6px">'+t('quizSec')+'</div><div class="quiz-list">'+myQuizzes.map(qz=>{const r=(S.quizResults||[]).find(x=>x.quiz_id===qz.id);const done=!!r;const qm=t({audio:'qmAudio',dict:'qmDict',pinyin:'qmPinyin',mean:'qmMean',choice:'qmChoice',cloze:'qmCloze',custom:'qmCustom'}[qz.mode||'dict']||'qmDict');const _qd=done?null:dueInfo(qz.due_date);return `<div class="quiz-card${done?' done':''}"${done?'':' data-act="startQuiz" data-id="'+qz.id+'"'}><span class="quiz-ic">📝</span><div style="flex:1;min-width:0"><b>${esc(qz.title||t('quizDefTitle'))}</b><div class="muted" style="font-size:12px">${qm}${(!done&&qz.due_date)?('　📅 '+esc(qz.due_date)):''}</div></div>${done?`<span class="badge badge-ok">${r.score}/${r.total}</span>`:(_qd?`<span class="badge ${_qd.cls}">${_qd.label}</span>`:`<span class="badge badge-soon">${t('quizNotTaken')}</span>`)}</div>`;}).join('')+'</div>'):'';
  const _wbTodo=todoWbHtml();
  const lqpCard=lqpCardHtml();
  /* WORKTASK_V1568 Quinn：「然後手寫的那個跑到哪裡去了」。
     老師指派的「寫字作業」和「翻牌配對作業」本來只長在〈首頁 › 近期待辦〉，
     〈我的作業〉這一頁一個字都沒有——她在作業頁找，當然找不到。
     這裡把「還沒做完的」那幾份也列到作業頁，資料和入口都跟首頁同一個，不是另做一套。
     做完的就不列（寫字＝每個字都寫滿次數／翻牌＝玩完一輪），跟首頁的判斷一致。 */
  const taskCard=(function(){
    if(S.preview)return '';
    const rows=[];
    try{wtMine().forEach(x=>{if(wtAllDone(x))return;
      const need=wtNeed(x),left=wtLeft(x);
      rows.push({act:'startWrite',id:x.id,ic:'✍️',
        tt:x.title||LT({zh:'寫字作業',cn:'写字作业',en:'Writing practice',vi:'Luyện viết'}),
        sb:LT({zh:'每個字寫 '+need+' 次'+(left?('　還剩 '+left+' 次'):''),
               cn:'每个字写 '+need+' 次'+(left?('　还剩 '+left+' 次'):''),
               en:need+'× each character'+(left?('　'+left+' left'):''),
               vi:'Mỗi chữ viết '+need+' lần'+(left?('　còn '+left+' lần'):'')}),
        due:x.due_date||''});});}catch(e){}
    try{gtMine().forEach(x=>{if(gtMyRec(x.id))return;
      rows.push({act:'startGame',id:x.id,ic:'🃏',
        tt:x.title||LT({zh:'翻牌配對',cn:'翻牌配对',en:'Memory match',vi:'Lật thẻ ghép đôi'}),
        sb:LT({zh:'玩完一輪就算完成',cn:'玩完一轮就算完成',
               en:'Finish one round to complete it',vi:'Chơi xong một vòng là hoàn thành'}),
        due:x.due_date||''});});}catch(e){}
    if(!rows.length)return '';
    return '<div class="lesson-label" style="margin-top:6px">'
      +esc(LT({zh:'老師指派的練習',cn:'老师指派的练习',en:'Assigned practice',vi:'Bài luyện giáo viên giao'}))
      +'</div><div class="quiz-list">'
      +rows.map(r=>{const di=r.due?dueInfo(r.due):null;
        return '<div class="quiz-card" data-act="'+r.act+'" data-id="'+esc(r.id)+'">'
          +'<span class="quiz-ic">'+r.ic+'</span>'
          +'<div style="flex:1;min-width:0"><b>'+esc(r.tt)+'</b>'
          +'<div class="muted" style="font-size:12px">'+esc(r.sb)+(r.due?('　📅 '+esc(r.due)):'')+'</div></div>'
          +(di?('<span class="badge '+esc(di.cls)+'">'+esc(di.label)+'</span>')
              :('<span class="badge badge-soon">'+esc(LT({zh:'未完成',cn:'未完成',en:'To do',vi:'Chưa làm'}))+'</span>'))
          +'</div>';}).join('')+'</div>';})();
  const fhCard=fhListHtml();/* FREEHW_V1631 */
  if(!ls.length&&!myQuizzes.length&&!lqpCard&&!taskCard){$('#screen').innerHTML='<div class="pg-h"><h2>✍️ '+esc(t('navWork'))+'</h2></div>'+banner+fhCard+_wbTodo+uploadCardHtml()+submittedWorkHtml()+((_wbTodo||fhCard)?'':emptyHtml('✍️',t('noWork'),t('noWorkSub')));return;}
  let overdue=0,soon=0;ls.forEach(l=>{const r=resultOf(l.id);if(r&&r.status==='done')return;const di=dueInfo(l.due_date);if(di){if(di.cls==='badge-overdue')overdue++;else if(di.cls==='badge-soon')soon++;}});
  const fbN=ls.filter(l=>{const r=resultOf(l.id);return r&&(r.comment||(r.feedback&&Object.keys(r.feedback).length));}).length;
  const sentFbN=(S.sentences||[]).filter(s=>s.status==='reviewed'&&((s.overall&&s.overall.trim())||(s.feedback&&Object.keys(s.feedback).length))).length;
  const discFbN=(S.discussions||[]).filter(s=>s.status==='reviewed'&&((s.overall&&s.overall.trim())||(s.feedback&&Object.keys(s.feedback).length))).length;
  const shadowFbN=(S.shadows||[]).filter(s=>s.status==='reviewed'&&((s.overall&&s.overall.trim())||(s.feedback&&Object.keys(s.feedback).length))).length;
  const nbp=[];if(overdue)nbp.push(`<span class="nb-item over">⏰ ${overdue} 份逾期</span>`);if(soon)nbp.push(`<span class="nb-item soon">📅 ${soon} 份快到期</span>`);if(fbN)nbp.push(`<button class="nb-item fb" data-act="section" data-id="grades">💬 老師有 ${fbN} 則建議</button>`);if(sentFbN)nbp.push(`<button class="nb-item fb" data-act="section" data-id="cards">✍️ 造句有 ${sentFbN} 則批改</button>`);if(discFbN)nbp.push(`<button class="nb-item fb" data-act="section" data-id="content">💬 問題與討論有 ${discFbN} 則批改</button>`);if(shadowFbN)nbp.push(`<button class="nb-item fb" data-act="section" data-id="content">🗣 跟讀有 ${shadowFbN} 則回饋</button>`);
  if((overdue||soon)&&('Notification'in window)&&Notification.permission==='default')nbp.push('<button class="nb-item" data-act="enableNotify">🔔 '+LT({zh:'開啟提醒',cn:'开启提醒',en:'Turn on reminders',vi:'Bật nhắc nhở'})+'</button>');
  const nb=nbp.length?`<div class="notify-bar">${nbp.join('')}</div>`:'';
  const sessCard='';
  const meetCard='';   /* DEDUP_V1454 這一行本來是 infoBarHtml('drive')：
     Drive 連結同時出現在這裡、課程›檔案、資訊›快速連結三個地方。
     檔案的主人是「課程 › 檔案」，這一頁只管作業，所以這裡不放了。
     （變數名字叫 meetCard 但裝的是 Drive，是以前改到一半留下來的。） */
  /* CLEANWORK_V976 「加入手機／Google 日曆」從作業頁拿掉——這一頁是給學生做作業的，
     不是看行事曆的地方。（H.addCal 留著，之後要放回別頁隨時可以叫。） */
  // 成就徽章
  const allLs=myLessons();const doneCnt=allLs.filter(l=>{const r=resultOf(l.id);return r&&r.status==='done';}).length;const _b=[];
  if(_st.streak>=2)_b.push(LT({zh:'<span class="achv">🔥 連續 '+_st.streak+' 天</span>',cn:'<span class="achv">🔥 连续 '+_st.streak+' 天</span>',en:'<span class="achv">🔥 '+_st.streak+'-day streak</span>',vi:'<span class="achv">🔥 '+_st.streak+' ngày liên tiếp</span>'}));
  if(doneCnt>0)_b.push(LT({zh:'<span class="achv">✅ 完成 '+doneCnt+' 課</span>',cn:'<span class="achv">✅ 完成 '+doneCnt+' 课</span>',en:'<span class="achv">✅ '+doneCnt+' lessons done</span>',vi:'<span class="achv">✅ Đã xong '+doneCnt+' bài</span>'}));
  if(allLs.length>0&&doneCnt>=allLs.length)_b.push(LT({zh:'<span class="achv gold">🏆 全部完成！</span>',cn:'<span class="achv gold">🏆 全部完成！</span>',en:'<span class="achv gold">🏆 All done!</span>',vi:'<span class="achv gold">🏆 Hoàn thành tất cả!</span>'}));
  const badgeStrip=_b.length?'<div class="achv-row">'+_b.join('')+'</div>':'';
  /* DEDUP_V1454 這張「📢 公告 Notice」拿掉了，而且它本來就是壞的，兩個毛病：
     （一）它讀 a.text，但公告存的是 title 和 body——所以印出來只有日期，一個字都沒有。
     （二）另外兩個放公告的地方都會先過濾 assignedToMe，只有這裡沒有，
          所以學生會在這裡看到「別的學生的公告」的日期。實測：兩列，都是空的，
          其中一列是發給別人的。公告統一由「課程 › 公告」負責，首頁有摘要。 */
  const annCard='';
  /* LIVEWORK_V1567 Quinn：「這邊出現加入即時比賽，那邊請你先關掉」。
     這張黃卡本來同時出現在「課程」和「我的作業」兩頁，功能開關的說明也只寫「學生首頁」。
     作業頁是學生要找作業的地方，這裡拿掉；「課程」那一頁保留。
     要整個關掉（兩頁都不出現）：設定 › 功能開關 › 🎮 即時比賽 Live Quiz 關起來即可。 */
  const liveJoinCard='';
  /* CLEANWORK_V976 「課後小結」拿掉。那一欄是老師點名時寫給自己的備註
     （例如「提早10分鐘下課，下次補回來」），不是寫給學生看的。 */
  const _wh='<div class="pg-h"><h2>✍️ '+esc(t('navWork'))+'</h2></div>';
  const payCard=uploadCardHtml();   /* 費用只放在「資訊」頁，不出現在課程／作業 */
  /* LESBOOK_V976 這一排課本來直接接在作業簿那一段的「📚 時代華語三」標題底下，
     看起來就變成時代華語三的東西。改成跟作業簿一樣照「教材」分組，
     每一本自己一個標題，屬於別本的課就不會被算在別人頭上。 */
  const _lesRow=(l,i)=>{
    /* PEND_V1455 Quinn：「你只出現 20/28，是不是因爲課外活動沒做？」不是。
       課室活動分開存（kind:'act'），從來沒進過分母。真正的原因是 isManualQ 的範圍：
       造句、口說、問答、選項題、填空（一律人工批改）、沒填標準答案的單選題，
       這些題在老師批改前一律 0 分，但分母照算，所以會先看到 20/28。
       以前送出之後這一列還是印「開始作答 →」，學生會以為沒交成功；
       現在明講「已送出，等老師批改」。 */
    const r=resultOf(l.id),qn=answerableOf(l.id).length,done=r&&r.status==='done';
    const pend=!!(r&&r.status==='pending');
    const pct=done&&r.total?Math.round(r.score/r.total*100):0,di=dueInfo(l.due_date);
    return `<div class="card lesson-row ${done?'done':''}" data-act="openLesson" data-id="${l.id}">
      <div class="lesson-no">${done?'✓':(l.kind==='classical'?'📜':(l.order_index||i+1))}</div>
      <div class="grow"><h3>${esc(l.title)}</h3>
        <div class="meta" style="margin-top:4px;align-items:center"><span>📝 ${qn} ${t('q')}</span>${dlgHasAudio(l)?'<span class="tag gold">🔊</span>':''}${di?`<span class="badge ${di.cls}">${di.label}</span>`:''}</div>
        ${done?`<div class="progress"><span style="width:${pct}%"></span></div>`:''}</div>
      ${done?`<div class="score-pill">${r.score}/${r.total}<br><small>${t('score')}</small></div>`
        :(pend?`<div class="tag">⏳ ${esc(th('pending'))}</div>`
              :`<div class="tag accent">${(r&&r.status==='draft')?t('resume'):t('start')} →</div>`)}</div>`;};
  const lesBlk=(function(){
    if(!ls.length)return '';
    const OTHER=LT({zh:'其他教材',cn:'其他教材',en:'Other materials',vi:'Giáo trình khác'});
    const g={},order=[];
    ls.forEach(l=>{const b=((l.textbook||'').trim())||OTHER;
      if(!g[b]){g[b]=[];order.push(b);}g[b].push(l);});
    /* 「其他教材」排最後，不要擋在正式教材前面 */
    order.sort((x,y)=>(x===OTHER?1:0)-(y===OTHER?1:0)||String(x).localeCompare(String(y),'zh-Hant'));
    order.forEach(b=>g[b].sort((x,y)=>(Number(x.order_index)||0)-(Number(y.order_index)||0)));
    /* LESBOOK_V977 不要再加「課文練習題」那種標題——有些課根本不是課文，
       是只有題目的題庫，寫成課文練習題是錯的。直接印書名就好，
       而且一定要印：只有一本的時候省略書名，等於還是不知道它是哪一本的。 */
    return order.map(b=>'<div class="wb-book-hd">📚 '+esc(b)+' <span class="wb-book-n">'+g[b].length+'</span></div>'
      +'<div class="cards">'+g[b].map(_lesRow).join('')+'</div>').join('');
  })();
  /* WORKTOP_V1013 本來作業排在最後面，手機上第一張卡在 563px，滑不到。
     這一頁就叫「我的作業」，作業要在最上面。其餘的東西一個都沒拿掉，往下移而已。 */
  $('#screen').innerHTML=_wh+banner+nb+lesBlk+fhCard+quizCard+lqpCard+taskCard+_wbTodo
    +badgeStrip+liveJoinCard+submittedWorkHtml()+classUpcomingHtml()+payCard;
}
function lessonTags(l){const tags=[];
  try{
    const nd=lessonDialogues(l).filter(d=>d&&(d.content||'').trim()).length;
    const nv=lessonDialogues(l).reduce((s,d)=>s+parseVocab(d.vocabulary).length,0);
    const ng=(l.grammar_points||[]).length;
    const nq=answerableOf(l.id).length;
    if(nd){/* 標籤跟著段落名走：課本是「課文」就不要寫「對話」 */
      const _d0=lessonDialogues(l).find(d=>d&&(d.content||'').trim());
      const _t0=((_d0&&_d0.title)||'').trim();
      const _ic=(t('tgDlg').match(/^\S+/)||['\u{1F4AC}'])[0];
      tags.push((_t0&&[..._t0].length<=6)?(_ic+' '+secName(_t0)):t('tgDlg'));}/* SECNAME_V969 */
    if(nv)tags.push(t('tgVocab')+' '+nv);
    if(ng)tags.push(t('tgGram')+' '+ng);
    /* WORDQ_V744 沒有課文、只有題目的課（例如 TOCFL 的考題），叫「作業」很怪，
       那不是老師出的作業，是這一課本身的練習題。 */
    if(nq)tags.push((nd?t('tgWork'):LT({zh:'✍️ 練習題',cn:'✍️ 练习题',en:'✍️ Practice',vi:'✍️ Bài luyện'}))+' '+nq+' '+t('tgQ'));
    if(l.handout_url)tags.push(t('tgHandout'));
  }catch(e){}
  const r=(!S.preview)?resultOf(l.id):null;const done=r&&r.status==='done';
  if(!tags.length&&!done)return '';
  return `<div class="ls-tags">${tags.map(x=>`<span class="ls-tag">${x}</span>`).join('')}${done?'<span class="ls-tag done">'+t('tgDone')+'</span>':''}</div>`;
}
function teacherFbCount(){let n=0;const hf=d=>!!((d.overall&&String(d.overall).trim())||(d.feedback&&Object.keys(d.feedback).length));
  (S.results||[]).forEach(r=>{if(r&&r.status==='done'&&(r.comment||(r.feedback&&Object.keys(r.feedback).length)))n++;});
  (S.discussions||[]).forEach(d=>{if(d&&d.status==='reviewed'&&hf(d))n++;});
  (S.gpracs||[]).forEach(d=>{if(d&&d.status==='reviewed'&&hf(d))n++;});
  (S.sentences||[]).forEach(d=>{if(d&&d.status==='reviewed'&&hf(d))n++;});
  (S.shadows||[]).forEach(d=>{if(d&&d.status==='reviewed'&&hf(d))n++;});
  return n;}
function lessonCardHtml(l,i){
    /* TRYMODE_V743 討論與語法練習的輸入框，試做模式一併打開 */
    const hasDisc=lessonHasDisc(l),ddoc=hasDisc?discDocOf(l.id):null,canAns=hasDisc&&(!S.preview||S.tryMode);
    const discBar=canAns?`<div class="disc-submit">
        ${ddoc&&ddoc.status==='submitted'?`<div class="notice">📨 ${t('discSubmitted')}</div>`:''}
        ${ddoc&&ddoc.status==='reviewed'?`<div class="notice">✅ ${t('discReviewed')}</div>`:''}
        ${(ddoc&&ddoc.status==='reviewed'&&ddoc.overall)?`<div class="card fb-overall" style="margin:6px 0"><b>${t('discOverall')}</b><div style="margin-top:4px">${esc(ddoc.overall)}</div></div>`:''}
        <button class="btn btn-accent" style="width:100%;padding:11px" data-act="submitDisc" data-id="${l.id}">${(ddoc&&(ddoc.status==='submitted'||ddoc.status==='reviewed'))?t('discResubmit'):t('discSubmit')}</button></div>`:'';
    const lid=l.id;const note=noteOf(lid);const nhtml=(note&&note.html)?note.html:((note&&note.text)?esc(note.text).replace(/\n/g,'<br>'):'');
    const notesCol=S.preview?'':`<div class="ls-notes">
        <div class="note-head">📝 ${t('myNotes')} <span style="margin-left:auto;display:inline-flex;gap:6px;align-items:center"><button class="btn btn-sm" type="button" data-act="noteDownload" data-id="${lid}" title="${esc(t('nDownWord'))}">⬇ Word</button><button class="note-close" type="button" data-act="toggleNotes" data-id="${lid}" aria-label="${esc(t('collapse'))}" style="margin-left:0">✕</button></span></div>
        <div id="note-time-${lid}" style="font-size:12px;color:var(--muted);margin:0 0 8px">${note&&note.updated_at?(t('noteEdited')+'：'+fmtDT(note.updated_at)):''}</div>
        <div class="note-tabs"><button type="button" class="note-tab on" data-act="noteTab" data-id="${lid}::type">${t('nTypeTab')}</button><button type="button" class="note-tab" data-act="noteTab" data-id="${lid}::draw">${t('nDrawTab')}</button></div>
        <div class="note-pane" id="note-type-${lid}"><div class="note-fmtbar"><button type="button" class="note-fmt" data-act="noteFmt" data-id="${lid}::bold" title="${esc(t('fmtBold'))}"><b>B</b></button><button type="button" class="note-fmt" data-act="noteFmt" data-id="${lid}::italic" title="${esc(t('fmtItalic'))}"><i>I</i></button><button type="button" class="note-fmt" data-act="noteFmt" data-id="${lid}::underline" title="${esc(t('fmtUnder'))}"><u>U</u></button><span class="note-hl-wrap"><button type="button" class="note-fmt" data-act="hlPop" data-id="${lid}" title="${esc(t('fmtHl'))}">🖍</button><span class="hl-pop hide" id="hl-pop-${lid}"><button type="button" class="hl-sw" style="background:#FDE68A" data-act="noteFmt" data-id="${lid}::hl:#FDE68A" title="${esc(t('cYellow'))}"></button><button type="button" class="hl-sw" style="background:#BFE0CB" data-act="noteFmt" data-id="${lid}::hl:#BFE0CB" title="${esc(t('cGreen'))}"></button><button type="button" class="hl-sw" style="background:#E2CFFA" data-act="noteFmt" data-id="${lid}::hl:#E2CFFA" title="${esc(t('cPink'))}"></button><button type="button" class="hl-sw" style="background:#C7D8EF" data-act="noteFmt" data-id="${lid}::hl:#C7D8EF" title="${esc(t('cBlue'))}"></button><button type="button" class="hl-sw" style="background:#F2E0AE" data-act="noteFmt" data-id="${lid}::hl:#F2E0AE" title="${esc(t('cOrange'))}"></button><button type="button" class="hl-sw hl-none" data-act="noteFmt" data-id="${lid}::hl:none" title="${esc(t('fmtHlNone'))}">✕</button></span></span><button type="button" class="note-fmt" data-act="noteFmt" data-id="${lid}::clear" title="${esc(t('fmtClear'))}">🧹</button><button type="button" class="btn btn-sm btn-accent note-save" data-act="noteSaveNow" data-id="${lid}">${t('nSave')}</button></div><div class="note-rich" contenteditable="true" id="note-rich-${lid}" data-lid="${lid}" data-ph="${esc(t('nPh'))}">${nhtml}</div><div class="hint note-status" id="note-st-${lid}"></div></div>
        <div class="note-pane hide" id="note-draw-${lid}"><div class="hw-wrap"><canvas id="note-cv-${lid}" class="hw-canvas note-cv" width="660" height="440"></canvas></div><div class="hw-tools"><button class="btn btn-sm btn-accent" type="button" data-act="noteSaveInk" data-id="${lid}">${t('nSaveInk')}</button><button class="btn btn-sm" type="button" data-act="noteClearInk" data-id="${lid}">${t('nClear')}</button><span class="hint">${t('nHandHint')}</span></div></div>
      </div>`;
    return `<details class="card ls-card" data-lslid="${lid}"${(S.preview||S.openLesson===l.id)?' open':''}><summary class="row-between" style="cursor:pointer;list-style:none" title="${esc(t('lsToggle'))}"><div style="display:flex;gap:12px;align-items:center;min-width:0">
      <div class="lesson-no">${(l.handout_url&&!lessonHasContent(l))?'📄':(l.kind==='classical'?'📜':(l.order_index||i+1))}</div><div style="min-width:0"><h3 style="margin:0">${esc(l.title)}</h3>${lessonTags(l)}</div></div><div style="display:flex;gap:8px;align-items:center;flex:none">${S.preview?'':`<button class="btn btn-sm note-toggle" type="button" data-act="toggleNotes" data-id="${lid}">📝 ${t('myNotes')}</button>`}${dlgHasAudio(l)?'<span class="tag gold">🔊</span>':''}<span class="ls-chev" style="opacity:.45">▾</span></div></summary>
      ${(function(){const vN=lessonVocab(l).length;const wN=S.preview?0:wrongQuestions().filter(q=>q.lesson_id===lid).length;if(!vN&&!wN)return '';
        return `<div class="ls-lesson-tools" style="display:flex;gap:8px;flex-wrap:wrap;margin:12px 0 0">${vN?`<button class="btn btn-sm" type="button" data-act="lessonCards" data-id="${lid}">🃏 ${t('navCards')}（${vN}）</button>`:''}${''/* NOWRONG_V1508 錯題本的第二個入口（課文頁動作列）也拿掉 */}</div>`;})()}
      <div class="lesson-split" id="ls-${lid}" style="margin-top:12px">
        <div class="ls-text">${lessonBodyHtml(l,{answerable:canAns,doc:ddoc})}</div>
        ${notesCol}
      </div></details>`;
}
function pronBoardGroupsHtml(p,sc){
  return (p.pron_groups||[]).map(g=>{
    const cards=(g.items||[]).map(it=>{
      const prim=sc==='zh'?(it.zh||it.py||''):(it.py||it.zh||'');
      const sec=sc==='zh'?(it.py||''):(it.zh||'');
      const hasA=!!it.audio;
      return `<div class="pron-card${hasA?' has-a':''}"${hasA?` data-act="pronPlay" data-u="${esc(it.audio)}"`:''}><div class="pron-sym">${esc(prim)}</div>${sec?`<div class="pron-sym2">${esc(sec)}</div>`:''}${hasA?'<div class="pron-play">🔊</div>':''}${it.tip?`<div class="pron-tip">${esc(it.tip)}</div>`:''}${it.ex?`<div class="pron-ex">${esc(it.ex)}</div>`:''}</div>`;
    }).join('');
    return `<div class="pron-group">${g.label?`<div class="pron-glabel">${esc(g.label)}</div>`:''}<div class="pron-grid">${cards}</div></div>`;
  }).join('');
}
function pronLessonCardHtml(p){
  const sc=S.pronScript||(S.lang==='vi'?'py':'zh');
  const toggle=`<div class="pron-toggle"><button class="pron-sw${sc==='zh'?' on':''}" data-act="pronScript" data-id="zh">${t('pronZhuyin')}</button><button class="pron-sw${sc==='py'?' on':''}" data-act="pronScript" data-id="py">${t('pronPinyin')}</button></div>`;
  const quizCta=(p.pron_quiz&&p.pron_quiz.length)?`<div style="margin-top:14px"><button class="btn btn-accent" data-act="pronQuizStart" data-id="${p.id}">🎧 ${t('pronQuiz')}（${p.pron_quiz.length}）</button></div>`:'';
  return `<div class="card pron-lesson"><div class="row-between"><h3>🔤 ${esc(p.title||'發音')}</h3>${toggle}</div>${handoutHtml(p)}<div class="hint" style="margin:2px 0 10px">${t('pronPlayHint')}</div>${pronBoardGroupsHtml(p,sc)}${quizCta}</div>`;
}
function classDaysHtml(bare){
  if(S.preview)return '';
  const _gs=myGroups();
  if(_gs.length&&!_gs.some(g=>!!classMetaOf(g).show_dates))return '';
  const log=(Array.isArray(S.me&&S.me.class_log)?S.me.class_log:[]).slice().filter(e=>e&&e.date).sort((a,b)=>(b.date||'').localeCompare(a.date||''));
  if(!log.length)return '';
  const M={attended:[t('stAtt'),'#1F6A54','✅'],leave:[t('stLeave'),'#A33227','🟡'],absent:[t('stAbsent'),'#A33227','🔴']};
  const freeLab=({zh:'免費',cn:'免费',en:'Free',vi:'Miễn phí'})[S.lang||'zh']||'免費';
  const vidLab=({zh:'上課影片',cn:'上课影片',en:'Class video',vi:'Video buổi học'})[S.lang||'zh']||'上課影片';
  const rows=log.slice(0,20).map(e=>{const m=M[e.status]||M.attended;const wd=wdLabel(e.date);const tm=(e.start||e.end)?` <span class="hint">${esc((e.start||'')+(e.end?'–'+e.end:''))}</span>`:'';const fb=(e.free&&e.status!=='leave')?`<span class="badge" style="background:#f3e8ff;color:#6D28D9;border-color:#7c3aed66;margin-left:6px">🎁 ${freeLab}</span>`:'';const hh=(myHourly()&&_logHours(e)!=null&&e.status!=='leave')?`<span class="hint" style="margin-left:6px">${myFmtQty(_logHours(e))} ${myUnit()}</span>`:'';const vb=e.video?`<a class="badge" style="background:#F8E7E4;color:#A33227;border-color:#b91c1c55;margin-left:6px;text-decoration:none" href="${esc(e.video)}" target="_blank" rel="noopener">🎬 ${vidLab}</a>`:'';return `<div class="dash-row" style="padding:6px 0;align-items:center;flex-wrap:wrap"><b>${esc(e.date)}</b>${wd?`<span class="hint" style="margin-left:4px">（${wd}）</span>`:''}${tm}${hh}${fb}${vb}<span class="grow"></span><span style="color:${m[1]};font-weight:600;white-space:nowrap">${m[2]} ${esc(m[0])}</span></div>`;}).join('');
  if(bare)return `<div style="margin-top:6px">${rows}</div>`;
  return `<details class="card" style="margin-bottom:12px"><summary style="cursor:pointer;font-weight:600;list-style-position:inside">🗓 ${t('myClassDays')} <span class="hint">（${log.length}）</span></summary><div style="margin-top:6px">${rows}</div></details>`;
}
function _vnT(hhmm){const m=/(\d{1,2}):(\d{2})/.exec(hhmm||'');if(!m)return '';let h=(parseInt(m[1],10)+23)%24;return (h<10?'0':'')+h+':'+m[2];}
function twVn(s,e){s=s||'';e=e||'';if(!s&&!e)return null;const tw=s+(e?'–'+e:'');const vs=_vnT(s),ve=_vnT(e);const vn=vs+(e&&ve?'–'+ve:'');return {tw,vn};}
function tzLegendHtml(){const L=S.lang||'zh';const txt=(L==='vi')?'🕒 Giờ Đài Loan (GMT+8) · Việt Nam (GMT+7)':(L==='en'?'🕒 Taiwan (GMT+8) · Vietnam (GMT+7)':'🕒 台灣 GMT+8 · 越南 GMT+7');return '<div class="hint" style="margin:2px 0 8px">'+txt+'</div>';}
function classUpcomingHtml(){
  if(S.preview)return '';
  const L=S.lang||'zh';
  const T=({zh:{title:'接下來的課',next:'下一堂',today:'今天',tmr:'明天',din:d=>'還有 '+d+' 天',none:'目前沒有預排的課'},
            cn:{title:'接下来的课',next:'下一堂',today:'今天',tmr:'明天',din:d=>'还有 '+d+' 天',none:'目前没有预排的课'},
            en:{title:'Upcoming classes',next:'Next',today:'Today',tmr:'Tomorrow',din:d=>'in '+d+' days',none:'No upcoming classes yet'},
            vi:{title:'Lịch học sắp tới',next:'Buổi tới',today:'Hôm nay',tmr:'Ngày mai',din:d=>'còn '+d+' ngày',none:'Chưa có lịch học sắp tới'}})[L]||null;
  const TT=T||{title:'接下來的課',next:'下一堂',today:'今天',tmr:'明天',din:d=>'還有 '+d+' 天',none:'目前沒有預排的課'};
  const t0=new Date();t0.setHours(0,0,0,0);const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');const today=ymd(t0);
  const recorded=new Set((Array.isArray(S.me&&S.me.class_log)?S.me.class_log:[]).map(e=>e&&e.date).filter(Boolean));
  let ups=[];const seen=new Set();
  myGroups().forEach(g=>{const pl=classMetaOf(g).planned;if(Array.isArray(pl))pl.forEach(p=>{if(!p||!p.date||p.date<today)return;const k=g+'|'+p.date+'|'+(p.start||'');if(seen.has(k))return;seen.add(k);ups.push({date:p.date,start:p.start||'',end:p.end||'',note:p.note||''});});});
  const sp=(S.me&&Array.isArray(S.me.planned))?S.me.planned:[]; // 一對一：學生自己的預排
  sp.forEach(p=>{if(!p||!p.date||p.date<today)return;const k='S|'+p.date+'|'+(p.start||'');if(seen.has(k))return;seen.add(k);ups.push({date:p.date,start:p.start||'',end:p.end||'',note:p.note||''});});
  ups=ups.filter(u=>!recorded.has(u.date)); // 已上（已點名）的那天不再顯示
  if(!ups.length)return '';
  ups.sort((a,b)=>a.date.localeCompare(b.date)||String(a.start).localeCompare(String(b.start)));
  /* UPROW_V797 三欄：日期／時間／還有幾天。中間不再空一大段。 */
  const show=ups.slice(0,5);
  const rows=show.map((u,i)=>{
    const wd=wdLabel(u.date);const _t=twVn(u.start,u.end);
    const dd=Math.round((new Date(u.date+'T00:00:00')-t0)/86400000);
    const rel=dd<=0?TT.today:(dd===1?TT.tmr:TT.din(dd));
    const md=String(u.date).slice(5).replace('-','/');
    return `<div class="up-row${i===0?' first':''}">`
      +`<div class="up-d"><b>${esc(md)}</b>${wd?`<span>${esc(wd)}</span>`:''}</div>`
      +`<div class="up-t">${_t?`<span class="up-tw">${esc(_t.tw)}</span><span class="up-vn">${esc(_t.vn)}</span>`:'<span class="up-tw">—</span>'}`
      +`${u.note?`<span class="up-note">${esc(u.note)}</span>`:''}</div>`
      +`<div class="up-r">${i===0?`<span class="up-next">${esc(TT.next)}</span>`:''}<span>${esc(rel)}</span></div>`
      +`</div>`;}).join('');
  const more=(ups.length>show.length)?`<div class="up-more">${ups.length-show.length} +</div>`:'';
  return `<div class="card up-card"><div class="ann-h">📅 ${TT.title}</div>${tzLegendHtml()}<div class="up-list">${rows}</div>${more}${lvBtnHtml()}</div>`;
}
function lesTitle(l){if(!l)return '';const t=String(l.title||'').trim();
  /* LESNO_V745 標題本身已經有編號就不要再加一次。
     「第三課…」是舊有的判斷；TOCFL 那種課本的標題是「6-1」「6-2」，
     前面再掛「第16課」或「L16」就變成兩套編號，看的人會以為是不同的東西。
     所以只要標題開頭已經像編號（第N課／L16／6-1／3.／3、），就原樣顯示。 */
  /* CLNO_V1400 Quinn：「不是說文言文課程那邊不要出現這種第幾課嗎？」
     文言文（kind:'classical'）是一篇一篇的選文，不是課本的第幾課——
     課程清單那邊早就用 📜 取代數字了（LESSON 列的 .lesson-no），
     但標題這裡還是照 order_index 掛「第N課」，所以首頁「接著上這一課」
     會印成「第4課 刺客列傳——荊軻」。文言文一律用原標題，不加編號。 */
  if(l.kind==='classical')return t;
  if(!l.order_index)return t;
  if(/^第\s*[0-9０-９一二三四五六七八九十百廿卅]+\s*課/.test(t))return t;
  if(/^\s*[0-9０-９]+\s*[-–—.、·]\s*/.test(t))return t;
  if(/^\s*[LlUu]\s*[0-9０-９]+\b/.test(t))return t;
  return '第'+l.order_index+'課 '+t;}
function lessonTitleOf(lid){const l=(S.lessons||[]).find(x=>x.id===lid);if(!l)return '';return lesTitle(l);}
function swAnsText(a){if(a==null)return '';if(typeof a==='string')return a;if(Array.isArray(a))return a.map(x=>(x&&x.t!=null)?x.t:(typeof x==='string'?x:(x&&x.s?(Array.isArray(x.s)?x.s.join(''):x.s):''))).filter(v=>v!=null&&String(v).trim()).join('、');if(typeof a==='object'){if(a.t!=null)return String(a.t);try{return Object.values(a).filter(v=>v!=null&&String(v).trim()).join('、');}catch(e){return '';}}return String(a);}
function swQA(kind,doc,lid){const out=[];const fbm=(doc&&doc.feedback)||{};try{
  /* CLSW_V1670 Quinn：「文言文作業這邊看起來太恐怖了吧」。文言文是一段一個答案，本來把整段原文（連 { } [ ] 記號）當題目印出來。
     改成「第 N 段：開頭幾個字…」，記號拿掉。 */
  if(kind==='disc'){const l0=(S.lessons||[]).find(x=>x.id===lid);
    if(l0&&l0.kind==='classical'){const ans=doc.answers||{};const lines=clLinesOfS(l0)||[];
      lines.forEach((ln,qi)=>{const k='0_'+qi,a=ans[k];if(a==null||!String(a).trim())return;
        const t=clNameStrip(String(ln.orig||'')).replace(/\s+/g,'');
        out.push({q:LT({zh:'第 '+(qi+1)+' 段',cn:'第 '+(qi+1)+' 段',en:'Paragraph '+(qi+1),vi:'Đoạn '+(qi+1)})+'：'+(t.length>18?t.slice(0,18)+'…':t),a:String(a),fb:fbm[k]||''});});
      return out;}}
  if(kind==='disc'){const l=(S.lessons||[]).find(x=>x.id===lid);const ans=doc.answers||{};if(l)lessonDialogues(l).forEach((d,di)=>{(d.discussion||'').split('\n').map(s=>s.trim()).filter(Boolean).forEach((q,qi)=>{const a=ans[di+'_'+qi];if(a!=null&&String(a).trim())out.push({q,a:String(a),fb:fbm[di+'_'+qi]||''});});});}
  else if(kind==='gprac'){const ans=doc.answers||{};Object.keys(ans).forEach(qid=>{const qq=(S.questions||[]).find(x=>x.id===qid);out.push({q:(qq&&(qq.prompt||''))||'題目',a:swAnsText(ans[qid]),fb:fbm[qid]||''});});}
  else if(kind==='sent'){(doc.items||[]).forEach((it,i)=>{if(it&&it.sentence)out.push({q:it.word||'造句',a:String(it.sentence),fb:fbm[it.word]||fbm[i]||''});});}
  else if(kind==='result'){const ans=doc.answers||doc.responses||{};(answerableOf(lid)||[]).forEach(q=>{const a=ans[q.id];if(a!=null&&String(swAnsText(a)).trim())out.push({q:q.prompt||'題目',a:swAnsText(a),fb:fbm[q.id]||''});});}
}catch(e){}return out;}
/* ===================== 📁 老師給我的檔案 ===================== */
let MYFILES=[];
async function loadMyFiles(){
  try{const u=myUid();if(!u){MYFILES=[];return;}
    const snap=await firebase.firestore().collection('shares').where('uids','array-contains',u).get();
    MYFILES=snap.docs.map(d=>Object.assign({id:d.id},d.data()));
  }catch(e){MYFILES=[];}
}
function myFileSize(n){n=Number(n)||0;return n>1048576?((n/1048576).toFixed(1)+' MB'):(Math.max(1,Math.round(n/1024))+' KB');}
function myFilesHtml(){
  const L=x=>wbL(x);
  const fs=(MYFILES||[]).filter(f=>f&&f.url).slice().sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));
  if(!fs.length)return '';
  const rows=fs.map(f=>`<div class="dash-row" style="flex-wrap:wrap;align-items:flex-start;padding:7px 0">
    <b style="min-width:150px">📄 ${esc(f.filename||'')}</b>
    ${f.cat?`<span class="ls-tag">${esc(f.cat)}</span>`:''}
    ${f.lesson_title?`<span class="ls-tag">📚 ${esc(f.lesson_title)}</span>`:''}
    <span class="hint">${myFileSize(f.size)}　${esc(String(f.given_at||f.created_at||'').replace('T',' ').slice(0,10))}</span>
    <span class="grow"></span>
    <a class="btn btn-sm btn-primary" href="${esc(f.url)}" target="_blank" rel="noopener">⬇ ${L({zh:'下載',cn:'下载',en:'Download',vi:'Tải về'})}</a>
    ${f.desc?`<div style="flex-basis:100%;margin-top:2px" class="hint">${esc(f.desc)}</div>`:''}</div>`).join('');
  return `<details class="card" style="margin-bottom:12px" open><summary class="sw-title">📁 ${L({zh:'老師給我的檔案',cn:'老师给我的档案',en:'Files from my teacher',vi:'Tài liệu giáo viên gửi'})} <span class="hint">（${fs.length}）</span></summary>
    <div style="margin-top:8px">${rows}</div></details>`;
}
function fbLegendHtml(show){if(!show)return '';
  const m=[['✓',{zh:'沒問題',cn:'没问题',en:'All good',vi:'Đúng rồi'}],['✎',{zh:'建議修改',cn:'建议修改',en:'Suggested edit',vi:'Nên sửa'}],['✗',{zh:'答錯了',cn:'答错了',en:'Incorrect',vi:'Sai'}],['○',{zh:'還沒作答',cn:'还没作答',en:'Not answered',vi:'Chưa trả lời'}]];
  return `<div class="fb-legend">${m.map(x=>`<span><b>${x[0]}</b> ${esc(LT(x[1]))}</span>`).join('')}</div>`;}
function submittedWorkHtml(){
  if(S.preview)return '';
  const items=[];const hasFb=d=>!!((d.overall&&String(d.overall).trim())||(d.feedback&&Object.keys(d.feedback).length));
  (S.discussions||[]).forEach(d=>{if(!d||!d.disc_lesson||(d.status!=='submitted'&&d.status!=='reviewed'))return;items.push({lid:d.disc_lesson,type:t('discTitle'),at:d.submitted_at,reviewed:d.status==='reviewed',fb:hasFb(d),kind:'disc',doc:d});});
  (S.gpracs||[]).forEach(d=>{if(!d||!d.gprac_lesson||(d.status!=='submitted'&&d.status!=='reviewed'))return;items.push({lid:d.gprac_lesson,type:LT({zh:'語法練習',cn:'语法练习',en:'Grammar practice',vi:'Luyện ngữ pháp'}),at:d.submitted_at,reviewed:d.status==='reviewed',fb:hasFb(d),kind:'gprac',doc:d});});
  (S.sentences||[]).forEach(d=>{if(!d||!d.sent_lesson||(d.status!=='submitted'&&d.status!=='reviewed'))return;items.push({lid:d.sent_lesson,type:LT({zh:'造句',cn:'造句',en:'Sentences',vi:'Đặt câu'}),at:d.submitted_at,reviewed:d.status==='reviewed',fb:hasFb(d),kind:'sent',doc:d});});
  (S.results||[]).forEach(d=>{if(!d||(d.status!=='pending'&&d.status!=='done'))return;items.push({lid:d.lesson_id,type:LT({zh:'練習',cn:'练习',en:'Exercises',vi:'Bài tập'}),at:d.completed_at||d.updated_at,reviewed:d.status==='done',fb:!!(d.comment||(d.feedback&&Object.keys(d.feedback).length)),kind:'result',doc:d});});
  (S.shadows||[]).forEach(d=>{if(!d||!d.shadow_lesson||(d.status!=='submitted'&&d.status!=='reviewed'))return;items.push({lid:d.shadow_lesson,type:LT({zh:'逐句跟讀',cn:'逐句跟读',en:'Shadowing',vi:'Đọc theo từng câu'}),at:d.submitted_at,reviewed:d.status==='reviewed',fb:hasFb(d),kind:'shadow',doc:d});});
  if(!items.length)return '';
  items.sort((a,b)=>String(b.at||'').localeCompare(String(a.at||'')));
  const rows=items.map(it=>{
    const badge=it.reviewed?`<span class="badge badge-ok">✅ ${t('swReviewed')}</span>`:`<span class="badge badge-soon">🕓 ${t('swWaiting')}</span>`;
    const fb=it.fb?` <span class="badge badge-soon">💬 ${t('swFb')}</span>`:'';
    const head=`<div class="sw-head"><div style="flex:1;min-width:0"><b>${esc(lessonTitleOf(it.lid)||it.type)}</b> <span class="tag">${esc(it.type)}</span>${it.at?`<div class="hint" style="margin-top:2px">🕒 ${fmtDT(it.at)}</div>`:''}</div><div style="white-space:nowrap;text-align:right">${badge}${fb}</div></div>`;
    const qa=swQA(it.kind,it.doc,it.lid);
    const overall=(it.doc&&(it.doc.overall||it.doc.comment)||'').trim();
    const overallHtml=overall?`<div class="fb-overall" style="margin:8px 0;padding:10px 12px;background:#EDE9FE;border:1px solid #E2CFFA;border-radius:10px"><b>💬 ${t('swOverall')}</b><div style="margin-top:4px;white-space:pre-line">${esc(overall)}</div></div>`:'';
    const canRecall=!S.preview&&it.doc&&it.doc.id;
    const recallHtml=canRecall?`<div style="margin-top:10px;text-align:center"><button class="btn btn-sm" data-act="recallDoc" data-id="${esc(it.doc.id)}">↩️ ${t('swRecall')}</button><div class="hint" style="margin-top:3px">${t('swRecallHint')}</div></div>`:'';
    if(!qa.length)return `<details class="sw-row"><summary>${head}</summary><div class="sw-qalist">${overallHtml}${recallHtml}</div></details>`;
    const qaHtml=qa.map((x,i)=>`<div class="sw-qa"><div class="sw-q"><span class="sw-qn">${i+1}</span>${esc(x.q)}</div>${x.a?`<div class="sw-a">${esc(x.a)}</div>`:''}${x.fb?`<div class="fb-note" style="margin-top:4px">💬 ${t('sentFb')}：${esc(fbTxt(x.fb))}</div>`:''}</div>`).join('');
    return `<details class="sw-row"><summary>${head}<span class="sw-more">看繳交的 ${qa.length} 題 ▾</span></summary><div class="sw-qalist">${overallHtml}${qaHtml}${recallHtml}</div></details>`;
  }).join('');
  const recallAllBtn=(!S.preview&&items.length&&S.me&&S.me.is_test)?`<div style="margin:0 0 10px;text-align:right"><button class="btn btn-sm" data-act="recallAll">↩️ ${LT({zh:'全部收回（測試用）',cn:'全部收回（测试用）',en:'Take all back (testing)',vi:'Thu hồi tất cả (thử nghiệm)'})}</button></div>`:'';
  return `<details class="card sw-card" style="margin-bottom:12px" open><summary class="sw-title">📤 ${t('submittedWork')} <span class="hint">（${items.length}）</span></summary><div style="margin-top:8px">${recallAllBtn}${fbLegendHtml(items.some(x=>x.fb))}${rows}</div></details>`;
}
/* ===== 課程頁（NTU COOL 模組式） ===== */
function courseById(cid){const cs=courseList();return cs.find(c=>c.id===cid)||cs[0]||null;}
/* ══════ CLMOD_V1033 文言文在「課程模組」裡是空的 ══════
   Quinn：「學生看不到課欸」「點下去展開之後裡面空」。
   原因：modItems 是照「dialogues.content ／ 生詞 ／ 語法 ／ 題庫」去長項目的，
   可是文言文的內容放在 cl_lines、問題放在 cl_qs，四項都是 0，
   所以一個項目也長不出來，進度也就變成「已完成 0 / 0 個項目」。
   學生端本來就畫得出文言文（classicalBodyHtml），只是模組頁沒有入口。 */
function clLinesN(l){return (Array.isArray(l&&l.cl_lines)?l.cl_lines:[]).filter(x=>x&&String(x.orig||'').trim()).length;}
function clQsN(l){return (Array.isArray(l&&l.cl_qs)?l.cl_qs:[]).filter(x=>x&&x.q).length;}
function clDoneS(l){const d=discDocOf(l.id);return !!(d&&(d.status==='submitted'||d.status==='reviewed'));}
function lessonDone(l){
  if(l&&l.kind==='classical')return clDoneS(l);
  const r=resultOf(l.id);return !!(r&&r.status==='done');}
function modItems(l){
  const out=[];
  if(l&&l.kind==='classical'){
    const n=clLinesN(l);
    if(!n)return out;
    const qN=clQsN(l),qMode='off';/* NOCLQ_V1622 */
    const parts=[n+' '+LT({zh:'段',cn:'段',en:'paragraphs',vi:'đoạn'})];/* PARACNT_V1626 一行原文＝一段 */
    if(qN&&qMode!=='off')parts.push(qN+' '+LT({zh:'題',cn:'题',en:'questions',vi:'câu hỏi'}));
    const d=discDocOf(l.id);
    const b=(d&&(d.status==='submitted'||d.status==='reviewed'))
      ?'<span class="badge badge-ok">'+esc(t('sDone'))+'</span>'
      :((d&&d.status==='draft')?'<span class="badge badge-soon">'+esc(t('sDoing'))+'</span>':'');
    /* MODCL_V1621 Quinn：「這裡是不是反了？」——上面一行寫「文言文」，下面寫篇名 */
    out.push({ic:'📜',t:String(l.title||''),
      s:parts.join('　·　'),badge:b,act:'openLessonView',id:l.id});
    if(l.handout_url)out.push({ic:'📎',t:LT({zh:'講義',cn:'讲义',en:'Handout',vi:'Tài liệu'}),s:'',badge:'',act:'openLessonView',id:l.id});
    return out;
  }
  const dl=lessonDialogues(l).filter(d=>d&&(d.content||'').trim());
  const hasAudio=lessonDialogues(l).some(d=>d&&d.audio_url);
  const vN=lessonVocab(l).length;
  const gN=(l.grammar_points||[]).length;
  if(dl.length||vN||gN){
    const parts=[];
    /* STUVI_V993 段落名（對話一、短文…）要走 secName 才會變成 Hội thoại 1；
       老師自己打的標題 secName 會原樣留著，不會亂翻。 */
    dl.forEach(d=>{const ti=(d.title||'').trim();if(ti)parts.push(secName(ti));});
    if(vN)parts.push(t('vocab')+' '+vN);
    if(gN)parts.push(LT({zh:'語法',cn:'语法',en:'Grammar',vi:'Ngữ pháp'})+' '+gN);
    out.push({ic:'📖',t:LT({zh:'上課內容',cn:'上课内容',en:'Lesson content',vi:'Nội dung bài học'}),
      s:parts.join('　·　'),badge:(hasAudio?'<span class="badge badge-pending">🔊</span>':''),act:'openLessonView',id:l.id});
  }
  if(l.handout_url)out.push({ic:'📎',t:LT({zh:'講義',cn:'讲义',en:'Handout',vi:'Tài liệu'}),s:'',badge:'',act:'openLessonView',id:l.id});
  const qN=answerableOf(l.id).length;
  if(qN){const r=resultOf(l.id),di=dueInfo(l.due_date);
    let b='';
    if(r&&r.status==='done')b='<span class="badge badge-ok">'+esc(r.score+' / '+(r.total||qN))+'</span>';
    else if(di)b='<span class="badge '+di.cls+'">'+esc(di.label)+'</span>';
    else if(r&&r.status==='draft')b='<span class="badge badge-soon">'+esc(t('sDoing'))+'</span>';
    out.push({ic:'✍️',t:t('practice'),s:qN+' '+t('q'),badge:b,act:'openLesson',id:l.id});}
  const wbk=wbForLesson(l);
  if(wbk&&wbVisible(wbk)){
    const dd=wbDocOf(wbk.id);const d0=wbk.wb||{};
    const cnt=((d0.listen||[]).length)+((((d0.cloze||{}).keys)||[]).length)+((((d0.match||{}).rows)||[]).length)+((d0.gram||[]).length)+((((d0.read||{}).qs)||[]).length)+(((d0.write||{}).intro)?1:0);
    let b='';
    if(dd&&dd.status==='reviewed')b='<span class="badge badge-ok">'+esc(LT({zh:'已批改',cn:'已批改',en:'Graded',vi:'Đã chấm'}))+((dd.score&&dd.score.total)?(' '+dd.score.ok+'/'+dd.score.total):'')+'</span>';
    else if(dd&&dd.status==='submitted')b='<span class="badge badge-pending">'+esc(LT({zh:'已送出',cn:'已送出',en:'Submitted',vi:'Đã nộp'}))+((dd.score&&dd.score.total)?(' '+dd.score.ok+'/'+dd.score.total):'')+'</span>';
    else if(dd&&dd.status==='draft')b='<span class="badge badge-soon">'+esc(t('sDoing'))+'</span>';
    out.push({ic:'📒',t:LT({zh:'作業簿',cn:'作业簿',en:'Workbook',vi:'Sách bài tập'}),s:cnt+' '+t('q'),badge:b,act:'wbOpen',id:wbk.id});
  }
  /* ══════ NOWRONG_V1508 錯題本不要出現在課程模組裡 ══════
     Quinn 第三次說了：「我感覺不需要錯題本」。
     前兩次（MISTRM_V1352 標錯因、NOWRONG_V1402 選單入口）都只拿掉一個入口，
     這一列是漏掉的——它還會從「課程模組」長出來，而且會被算進
     「本課程進度 2/2」，造成「23 待複習」卻顯示 100% 已完成的矛盾。
     這裡把這一列也拿掉。底層的程式（wrongQuestions／mistDue）先留著不刪，
     刪掉牽連太廣；沒有任何入口叫得到它，學生就看不到了。 */
  return out;
}
function renderContent(){
  document.body.classList.remove('notes-active');
  if(S.openLesson){renderLegacyContent();return;}
  const L=S.lang||'zh';
  const T=({zh:{mod:'課程模組',ann:'公告',work:'作業',grade:'成績',file:'檔案',prog:'本課程進度',done:'已完成',items:'個項目',
                nomod:'老師還沒發佈課程內容',noann:'目前沒有公告',lock:'老師還沒開放',ing:'進行中',fin:'已完成',open:'開啟',nofile:'老師還沒放檔案到這門課',nofilesub:'老師上傳講義、音檔或作業檔之後，會出現在這裡。'},
            cn:{mod:'课程模组',ann:'公告',work:'作业',grade:'成绩',file:'档案',prog:'本课程进度',done:'已完成',items:'个项目',
                nomod:'老师还没发布课程内容',noann:'目前没有公告',lock:'老师还没开放',ing:'进行中',fin:'已完成',open:'开启',nofile:'老师还没放档案到这门课',nofilesub:'老师上传讲义、音档或作业档之后，会出现在这里。'},
            en:{mod:'Modules',ann:'Announcements',work:'Assignments',grade:'Grades',file:'Files',prog:'Course progress',done:'Completed',items:'items',
                nomod:'No content published yet',noann:'No announcements',lock:'Not open yet',ing:'In progress',fin:'Done',open:'Open',nofile:'No files for this course yet',nofilesub:'Handouts, audio and worksheets from your teacher will appear here.'},
            vi:{mod:'Bài học',ann:'Thông báo',work:'Bài tập',grade:'Điểm số',file:'Tài liệu',prog:'Tiến độ khoá học',done:'Đã xong',items:'mục',
                nomod:'Giáo viên chưa đăng nội dung',noann:'Chưa có thông báo',lock:'Chưa mở',ing:'Đang học',fin:'Xong',open:'Mở',nofile:'Khoá này chưa có tài liệu',nofilesub:'Tài liệu, file nghe hoặc bài tập giáo viên gửi sẽ hiện ở đây.'}})[L]
        ||{mod:'課程模組',ann:'公告',work:'作業',grade:'成績',file:'檔案',prog:'本課程進度',done:'已完成',items:'個項目',nomod:'老師還沒發佈課程內容',noann:'目前沒有公告',lock:'老師還沒開放',ing:'進行中',fin:'已完成',open:'開啟',nofile:'老師還沒放檔案到這門課',nofilesub:'老師上傳講義、音檔或作業檔之後，會出現在這裡。'};
  const cs=courseList();
  const cur=courseById(S.courseId)||cs[0];
  if(!cur){$('#screen').innerHTML=emptyHtml('📖',t('noContent'),t('noContentSub'));return;}
  S.courseId=cur.id;
/* DEDUP_V1454 Quinn：「上面五個分頁跟下面點進去有點重複」「重複太多了」。
   實際跑過一次九個畫面，同一樣東西最多出現在三個地方。這一版的規則是
   「每一樣東西有一個主人，首頁只放摘要和入口」：
     公告   → 主人是「課程 › 公告」；首頁留三則摘要＋「看全部公告 →」
     作業   → 主人是「我的作業」（課文練習、小考、作業簿、交檔案、已交的）
     成績   → 主人是「我的成績」（只有那裡看得到老師評語）
     檔案   → 主人是「課程 › 檔案」（雲端連結＋老師給我的檔案）
   所以課程裡的「作業」「成績」兩個分頁拿掉，「我的作業」裡的公告卡、
   Drive 連結、老師給我的檔案也拿掉。沒有任何功能消失，只是各歸各位。 */
  let tab=S.cTab||'mod';
  if(tab==='work'||tab==='grade')tab='mod';   /* 這兩個分頁拿掉了，舊的狀態導回課程模組 */
  const anns=(S.announcements||[]).filter(annMine).sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));/* ANNFIX_V1457 */
  const TABMETA={mod:['📚',T.mod],ann:['📣',T.ann],work:['✍️',T.work],grade:['📈',T.grade],file:['📁',T.file]};
  const tm=TABMETA[tab]||TABMETA.mod;
  /* CRUMB_V1455 Quinn：「爲什麼還要出現『課程模組』『公告』『檔案』？」
     量出來這一頁上面疊了四排導覽（麵包屑 23px＋大標 30px＋課程切換鈕 30px＋分頁列 41px），
     而且「當代中文課程一」出現 3 次（麵包屑、大標、切換鈕）、分頁名出現 2 次（麵包屑、分頁鈕）。
     麵包屑講的三件事下面全都看得到，所以課程頁不再顯示它。 */
  const cr=document.getElementById('crumb');
  if(cr){cr.classList.add('hide');cr.innerHTML='';}
  /* DEDUP_V1454 本來這裡還有 ['work','✍️ 作業'] 和 ['grade','📈 成績']。
     作業跟「我的作業」是同一批東西換個排法；成績那張表更是「我的成績」的縮水版——
     少了老師評語，學生在這裡看成績會以為老師沒寫話。兩個都拿掉，
     下面 tab==='work' / tab==='grade' 的程式原封不動留著，想放回來就把這兩項加回去。 */
  const nav=[['mod','📚 '+T.mod,''],['ann','📣 '+T.ann,anns.length||''],['file','📁 '+T.file,'']]
    .map(([k,lb,n])=>'<button class="'+(tab===k?'on':'')+'" data-act="cTab" data-id="'+k+'">'+esc(lb)+(n?'<span class="n">'+n+'</span>':'')+'</button>').join('');
  const ls=sortLes(cur.lessons);
  let body='';
  if(tab==='mod'){
    if(!ls.length)body=emptyHtml('📖',T.nomod,t('noContentSub'));
    else{
      let tot=0,fin=0;
      const mods=ls.map((l,i)=>{const its=modItems(l);tot+=its.length;
        const d=lessonDone(l);if(d)fin+=its.length;
        const st=d?'<span class="badge badge-ok">'+esc(T.fin)+'</span>':(answerableOf(l.id).length?'<span class="badge badge-soon">'+esc(T.ing)+'</span>':'');
        const open=(S.modOpen&&S.modOpen[l.id]===false)?' closed':'';
        return '<div class="mod'+open+'" data-mid="'+esc(l.id)+'">'
          +'<div class="mod-h" data-act="modTog" data-id="'+esc(l.id)+'"><span class="chev">▾</span>'
          +esc((l&&l.kind==='classical')?LT({zh:'文言文',cn:'文言文',en:'Classical Chinese',vi:'Văn ngôn'}):(''+(l.title||'')))+'<span class="grow"></span>'+st+'</div>'
          +'<div class="mod-items">'+its.map(it=>'<div class="mitem" data-act="'+it.act+'" data-id="'+esc(it.id)+'">'
            +'<span class="mi">'+it.ic+'</span><span class="mt">'+esc(it.t)+(it.s?'<span class="ms">'+esc(it.s)+'</span>':'')+'</span>'
            +(it.badge||'')+'<span class="pub">✓</span></div>').join('')+'</div></div>';}).join('');
      const pct=tot?Math.round(fin/tot*100):0;
      body='<div class="mprog"><div><b>'+esc(T.prog)+'</b><div class="hint">'+esc(T.done)+' '+fin+' / '+tot+' '+esc(T.items)+'</div></div>'
        +'<div class="bar"><i style="width:'+pct+'%"></i></div><b style="color:var(--accent)">'+pct+'%</b></div>'+mods;
    }
  }else if(tab==='ann'){
    /* ANNFIX_V1457 沒有標題的公告（現在後台存的就是這種）不要印一行空的粗體字，
       直接把內容當主體；有標題的舊公告照舊標題＋內文。 */
    body=anns.length?('<div class="card" style="padding:0">'+anns.map(a=>{
        const _t=annTitle(a),_b=annText(a);
        return '<div class="row" style="align-items:flex-start;padding:14px 16px">'
      +'<span style="font-size:19px">📣</span><div style="flex:1;min-width:0">'
      +(_t?('<b>'+esc(_t)+'</b>'):'')
      +(_b?('<div style="'+(_t?'color:var(--muted);font-size:13.5px;margin-top:2px':'font-size:14.5px')+';white-space:pre-line">'+esc(_b)+'</div>'):'')
      +'<div class="hint" style="margin-top:4px">'+esc(String(a.created_at||'').replace('T',' ').slice(0,16))+'</div></div></div>';}).join('')+'</div>')
      :emptyHtml('📣',T.noann,'');
  }else if(tab==='work'){
    const rows=ls.filter(l=>answerableOf(l.id).length).map(l=>{const r=resultOf(l.id),qn=answerableOf(l.id).length,di=dueInfo(l.due_date);
      const stt=(r&&r.status==='done')?'<span class="badge badge-ok">'+esc(t('sDone'))+'</span>'
        :(r&&r.status==='draft')?'<span class="badge badge-soon">'+esc(t('sDoing'))+'</span>'
        :(di?'<span class="badge '+di.cls+'">'+esc(di.label)+'</span>':'<span class="badge badge-pending">'+esc(t('sTodo'))+'</span>');
      return '<tr data-act="openLesson" data-id="'+esc(l.id)+'" style="cursor:pointer"><td><b>'+esc(l.title||'')+'</b></td><td>'+esc(l.due_date||'—')+'</td><td>'+stt+'</td><td>'+((r&&r.status==='done')?('<b>'+r.score+'</b> / '+(r.total||qn)):'—')+'</td></tr>';}).join('');
    const _lbl=(z,c,e,v)=>LT({zh:z,cn:c,en:e,vi:v});
    const _sec=(ic,tx)=>'<div class="lesson-label" style="margin:18px 0 8px">'+ic+' '+esc(tx)+'</div>';
    const exBlk=rows?('<div class="card" style="padding:0"><table class="ctab"><thead><tr><th>'+esc(_lbl('課文練習題','课文练习题','Lesson exercises','Bài luyện'))+'</th><th>'+esc(t('due'))+'</th><th></th><th>'+esc(t('score'))+'</th></tr></thead><tbody>'+rows+'</tbody></table></div>'):'';
    /* 這一個課程用到的教材，用來挑出屬於它的小考與作業簿 */
    const _bks=new Set(ls.map(l=>(l.textbook||'').trim()).filter(Boolean));
    const _lids=new Set(ls.map(l=>l.id));
    const _qs=(S.quizzes||[]).filter(qz=>assignedToMe(qz)).filter(qz=>{
      const src=qz.source_lesson||'';
      if(src)return _lids.has(src);
      return true; /* 自訂題目／老師錄音不綁教材，各課程都看得到 */
    }).sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));
    const qzBlk=_qs.length?(_sec('📝',t('quizSec').replace(/^\S*\s*/,'')||'隨堂小考')+'<div class="quiz-list">'+_qs.map(qz=>{
      const r=(S.quizResults||[]).find(x=>x.quiz_id===qz.id);const done=!!r;
      const qm=t({audio:'qmAudio',dict:'qmDict',pinyin:'qmPinyin',mean:'qmMean',choice:'qmChoice',cloze:'qmCloze',custom:'qmCustom'}[qz.mode||'dict']||'qmDict');
      const _qd=done?null:dueInfo(qz.due_date);
      return '<div class="quiz-card'+(done?' done':'')+'"'+(done?'':' data-act="startQuiz" data-id="'+qz.id+'"')+'><span class="quiz-ic">📝</span><div style="flex:1;min-width:0"><b>'+esc(qz.title||t('quizDefTitle'))+'</b><div class="muted" style="font-size:12px">'+esc(qm)+((!done&&qz.due_date)?('　📅 '+esc(qz.due_date)):'')+'</div></div>'
      +(_qd?('<span class="badge '+_qd.cls+'">'+_qd.label+'</span>'):'')
        +(done?'<span class="badge badge-ok">'+r.score+'/'+r.total+'</span>':'<span class="badge badge-soon">'+esc(t('quizNotTaken'))+'</span>')+'</div>';}).join('')+'</div>'):'';
    const _wbs=myWorkbooks().filter(w=>!_bks.size||_bks.has((w.textbook||'').trim()));
    const wbBlk=_wbs.length?(_sec('📒',_lbl('作業簿','作业簿','Workbook','Sách bài tập'))+'<div class="wb-list">'+_wbs.map(w=>
      '<div class="wb-card" data-act="wbOpen" data-id="'+esc(w.id)+'"><h4>📒 '+esc(w.title||'')+'</h4><div class="sub">'+esc(w.wb_name||'')+(w.wb_en?(' · '+esc(w.wb_en)):'')+'</div>'+wbStatusChip(w)+'</div>').join('')+'</div>'):'';
    body=(exBlk||qzBlk||wbBlk)?(exBlk+qzBlk+wbBlk):emptyHtml('✍️',t('noWork'),t('noWorkSub'));
  }else if(tab==='grade'){
    const rows=ls.filter(l=>answerableOf(l.id).length).map(l=>{const r=resultOf(l.id),qn=answerableOf(l.id).length;
      return '<tr><td>'+esc(l.title||'')+'</td><td>'+((r&&r.status==='done')?'<span class="badge badge-ok">'+esc(t('sDone'))+'</span>':'<span class="badge badge-pending">'+esc(t('sTodo'))+'</span>')+'</td><td>'+((r&&r.status==='done')?('<b>'+r.score+'</b> / '+(r.total||qn)):'—')+'</td></tr>';}).join('');
    body=rows?('<div class="card" style="padding:0"><table class="ctab"><thead><tr><th>'+esc(t('navContent'))+'</th><th></th><th>'+esc(t('score'))+'</th></tr></thead><tbody>'+rows+'</tbody></table></div>')
      :emptyHtml('📈',t('noGrades'),t('noGradesSub'));
  }else{
    /* DEDUP_V1454 這裡本來是「雲端連結＋交檔案給老師」。交東西是作業的事，
       已經統一到「我的作業」；這一頁改成放「老師給我的」：雲端連結＋老師上傳的檔案。 */
    body=(driveCardHtml()||'')+(myFilesHtml()||'');
    if(!body)body=emptyHtml('📁',T.nofile||T.file,T.nofilesub||'');/* FILEEMPTY_V1451 本來標題直接重印分頁名「檔案」、副標是空字串，學生看不懂 */
  }
  /* CRUMB_V1455 課程不只一門的時候，切換鈕那一排已經把目前這本反白了，
     上面再印一次同樣的大標是第三次重複，所以只有「單一課程」才印大標。
     手機上那行「📚 課程模組」（.cbody-h）留著不動：它在 821px 以上本來就是隱藏的，
     不屬於這次看到的重複；而 820px 以下分頁列會變成可以橫滑的，選到的那顆有可能
     被滑出畫面，那時候它是唯一知道「我在哪一頁」的線索。 */
  const _multi=cs.length>1;
  $('#screen').innerHTML=(_multi?'':('<div class="pg-h"><h2>'+esc(cur.name)+'</h2>'+(cur.sub?'<div class="sub">'+esc(cur.sub)+'</div>':'')+'</div>'))
    +(_multi?('<div style="display:flex;gap:7px;flex-wrap:wrap;margin-bottom:14px">'+cs.map(c=>'<button class="btn btn-sm '+(c.id===cur.id?'btn-accent':'')+'" data-act="openCourse" data-id="'+esc(c.id)+'">'+esc(c.name)+'</button>').join('')
        +(cur.sub?'<div class="sub" style="flex-basis:100%;margin-top:2px">'+esc(cur.sub)+'</div>':'')+'</div>'):'')
    +'<div class="cwrap"><nav class="cnav">'+nav+'</nav><div class="cbody">'
    +'<div class="cbody-h"><span class="cbody-ic">'+tm[0]+'</span><h2>'+esc(tm[1])+'</h2></div>'
    +body+'</div></div>';
  convScreen();setupCanvases();
}
function sortLes(ls){return (ls||[]).slice().sort((a,b)=>((a.textbook||'').localeCompare(b.textbook||''))||((a.order_index||0)-(b.order_index||0)));}
function renderLegacyContent(){
  document.body.classList.remove('notes-active');
  const _cr=document.getElementById('crumb');
  if(_cr&&S.openLesson){_cr.classList.add('hide');}
  else if(_cr){_cr.classList.remove('hide');
    const _bl0=S.openLesson?(myLessons().find(x=>x.id===S.openLesson)||null):null;
    const _bt0=_bl0?(''+(_bl0.title||'')):LT({zh:'課文',cn:'课文',en:'Lesson',vi:'Bài học'});
    _cr.innerHTML='<a data-act="section" data-id="home">'+esc(LT({zh:'首頁',cn:'首页',en:'Home',vi:'Trang chủ'}))+'</a> › <a data-act="backCourse">'+esc(LT({zh:'課程模組',cn:'课程模组',en:'Modules',vi:'Bài học'}))+'</a> › <span>'+esc(_bt0)+'</span>';}
  const _bl=S.openLesson?(myLessons().find(x=>x.id===S.openLesson)||null):null;
  const backBar=S.openLesson?('<div class="lv-back"><button type="button" class="lv-back-btn" data-act="backCourse">← '
    +esc(LT({zh:'課程模組',cn:'课程模组',en:'Modules',vi:'Bài học'}))+'</button><span class="lv-back-t">'
    +esc(_bl?(''+(_bl.title||'')):'')+'</span></div>'):'';
  const normals=myLessons().filter(l=>(lessonHasContent(l)||l.handout_url)&&(!S.openLesson||l.id===S.openLesson));
  const prons=(S.prons||[]).filter(p=>S.preview||assignedToMe(p));
  const _grp=myGroups();
  const clsBanner='';
  const meetTop=infoBarHtml('drive');
  const liveJoinCard=(S.preview||!(S.site&&S.site.live_on==='on'))?'':'<div class="ann-card" style="cursor:pointer;background:linear-gradient(135deg,#FDF3D8,#FDF3D8)" onclick="SLQ.join()"><div class="ann-h">🎮 '+esc(LT({zh:'加入即時比賽',cn:'加入即时比赛',en:'Join live quiz',vi:'Tham gia thi trực tiếp'}))+'</div><div class="ann-item">'+esc(LT({zh:'老師開始後，點這裡輸入代碼一起玩！',cn:'老师开始后，点这里输入代码一起玩！',en:'When your teacher starts, tap here and enter the code!',vi:'Khi giáo viên bắt đầu, bấm vào đây và nhập mã!'}))+'</div></div>';
  if(!normals.length&&!prons.length){$('#screen').innerHTML=(S.openLesson?backBar:(backBar+liveJoinCard+meetTop+clsBanner+classUpcomingHtml()))+emptyHtml('📖',t('noContent'),t('noContentSub'));return;}
  const entries=[...normals.map(l=>({k:'l',l,b:(l.textbook||'').trim()||t('uncat')})),...prons.map(p=>({k:'p',l:p,b:(p.textbook||'').trim()||t('navPron')}))];
  const books=[];entries.forEach(e=>{if(!books.includes(e.b))books.push(e.b);});
  const cur=(S.contentBook&&books.includes(S.contentBook))?S.contentBook:books[0];
  const tabBar=books.length>1?`<div class="book-bar2">${books.map(b=>`<button type="button" class="book-chip${b===cur?' on':''}" data-act="contentBook" data-id="${esc(b)}">${esc(b)}</button>`).join('')}</div>`:'';
  const shown=entries.filter(e=>e.b===cur);
  const cards=shown.map((e,i)=>e.k==='p'?pronLessonCardHtml(e.l):lessonCardHtml(e.l,i)).join('');
  const _hw=shown.filter(e=>e.k==='l'&&answerableOf(e.l.id).length);
  const _done=_hw.filter(e=>{const r=resultOf(e.l.id);return r&&r.status==='done';}).length;
  const progCard=(!S.preview&&_hw.length)?`<div class="card prog-card"><div class="prog-top"><b>${t('learnProg')}</b><span class="hint">${_done}/${_hw.length} ${t('lessonsDone')}</span></div><div class="prog-bar"><span style="width:${Math.round(_done/_hw.length*100)}%"></span></div></div>`:'';
  const _fbn=S.preview?0:teacherFbCount();
  const fbBanner=_fbn?`<div class="fb-banner" data-act="section" data-id="work">${t('fbGave1')} ${_fbn} ${t('fbGave2')}</div>`:'';
  /* LESONLY_V797 打開某一課 → 只有返回列和這一課；
     即時比賽、Drive、接下來的課、進度條、教材分頁都留在列表頁。 */
  $('#screen').innerHTML=S.openLesson
    ?(backBar+'<div class="cards">'+cards+'</div>')
    :(backBar+liveJoinCard+meetTop+clsBanner+classUpcomingHtml()+fbBanner+progCard+tabBar+'<div class="cards">'+cards+'</div>'+reviewCardHtml());
  convScreen();setupCanvases();
  if(!S.preview)shown.forEach(e=>{if(e.k!=='l')return;const n=noteOf(e.l.id);if(n&&n.ink){const cv=document.getElementById('note-cv-'+e.l.id);if(cv)loadNoteInk(cv,n.ink);}
    // 還原「語法練習」已填寫但尚未送出的答案（含草稿），並掛上自動儲存
    const lid=e.l.id;const scope=document.getElementById('ls-'+lid);if(!scope)return;const txt=scope.querySelector('.ls-text')||scope;
    const gd=gpracDocOf(lid);if(gd&&gd.answers&&gd.status!=='reviewed'){const pool=questionsOf(lid).filter(q=>q.bank!=='hw'&&q.type!=='note');try{fillSaved(pool,gd.answers);}catch(_){}}
    txt.addEventListener('input',ev=>{const el=ev.target;if(el&&(el.classList.contains('disc-ans')||el.classList.contains('note-rich')||el.id&&/^note-/.test(el.id)))return;if(H.gpracDraft)H.gpracDraft(lid);},false);});
  if(S.lang==='vi'){const bs=[];myLessons().forEach(l=>lessonDialogues(l).forEach(d=>parseVocab(d.vocabulary).forEach(v=>{if(v.back)bs.push(v.back);})));hydrateVi(bs);}else applyVi();
}
function renderCards(){
  if(S.flashAuto===undefined)S.flashAuto=(localStorage.getItem('hyc_flashauto')==='1');
  const vls=vocabLessons().slice().sort((a,b)=>((a.textbook||'').localeCompare(b.textbook||''))||((a.order_index||0)-(b.order_index||0)));
  const vfLabel=l=>{const tb=(l.textbook||'').trim();const ti=(l.title||'').trim();let core=ti||(l.order_index?('第'+l.order_index+'課'):'課');if(core.length>20)core=core.slice(0,19)+'…';let tbs=tb.length>14?tb.slice(0,13)+'…':tb;return (tbs?tbs+' · ':'')+core;};
  const fbar=vls.length>1?`<div class="vocab-filter"><button class="vf-btn ${!S.vocabLesson?'on':''}" data-act="vocabLesson" data-id="">${t('vfAll')}</button>${vls.map(l=>`<button class="vf-btn ${S.vocabLesson===l.id?'on':''}" data-act="vocabLesson" data-id="${l.id}">${esc(vfLabel(l))}</button>`).join('')}</div>`:'';
  const backBtn=`<div style="margin:0 0 10px"><button class="btn btn-sm btn-ghost" type="button" data-act="section" data-id="content">${t('back')} ${t('navContent')}</button></div>`;
  const all=vocabScoped();
  if(!all.length){$('#screen').innerHTML=backBtn+fbar+emptyHtml('🃏',t('noCards'),t('noCardsSub'));return;}
  if(S.flashIdx>=all.length)S.flashIdx=0;
  const v=all[S.flashIdx];const dueN=srsDueList().length;
  /* CARDLESS_V1571 Quinn：「我覺得你這個太多功能了。感覺沒必要」。
     V1570 我只是把六顆重新分組，她要的是「少幾顆」——我會錯意了。
     問過她之後，留下來的只有三顆：🎯 生詞測驗、✍️ 造句、🖌 練這一課的字。
     拿掉的：🔗 配對遊戲、✏️ 聽寫、📅 複習、🖊 寫這個字、🎤 跟讀（還有跟讀才會冒出來的「聽我的」）。
     「還沒／會了」也一起收起來——它們只餵「📅 複習」那一份清單，複習拿掉之後
     按了就沒有地方看得到結果了，留著是假的按鈕。想要的話把這一段改回來就有。
     剩三顆之後不再需要小標題和分組線，就一排平平的。
     發音和自動發音留著（只有老師上傳過錄音的課才會出現），那是卡片本身的功能。 */
  const _va=`<div class="va"><div class="va-b">`
    +`<button class="btn btn-sm" data-act="vocabQuiz">${t('vqBtn')}</button>`
    +`<button class="btn btn-sm" data-act="vocabSentence">${t('sentBtn')}</button>`
    +`<button class="btn btn-sm" data-act="hwLesson" title="${esc(LT({zh:'把這裡的生詞拆成一個一個字，照順序練',cn:'把这里的生词拆成一个一个字，照顺序练',en:'Split these words into single characters and write them in order',vi:'Tách các từ này thành từng chữ và luyện viết theo thứ tự'}))}">🖌 ${LT({zh:'練這一課的字',cn:'练这一课的字',en:'Write the characters',vi:'Luyện viết chữ'})}</button>`
    +`</div></div>`;
  const _hasAu=vocabHasAudio(S.lessons.find(x=>x.id===v.lessonId),v.di,v.vi);
  $('#screen').innerHTML=backBtn+fbar+_va+`
    <div class="flash-wrap">
    <div class="flash-top">${S.flashIdx+1} / ${all.length}</div>
    <div class="flash ${S.flashFlip?'flip':''}" data-act="flip"><div class="flash-inner">
      <div class="flash-face flash-front">${flashFront(v)}<small>${t('flip')}</small></div>
      <div class="flash-face flash-back">${v.pos?'<span class="vpos">'+esc(v.pos)+'</span> ':''}<span>${esc((v.back)||'—')}</span></div>
    </div></div>
    <div class="flash-controls">
      ${_hasAu?`<div class="flash-tools">
      <button class="btn btn-sm" data-act="vocabPlay" data-lesson="${v.lessonId}" data-di="${v.di}" data-vi="${v.vi}" data-text="${esc(v.front)}">🔊 ${LT({zh:'發音',cn:'发音',en:'Sound',vi:'Phát âm'})}</button>
      <button class="btn btn-sm ${S.flashAuto?'btn-accent':''}" data-act="flashAuto">🔁 ${LT({zh:'自動發音',cn:'自动发音',en:'Auto play',vi:'Tự phát'})}${S.flashAuto?'：'+LT({zh:'開',cn:'开',en:'on',vi:'bật'}):'：'+LT({zh:'關',cn:'关',en:'off',vi:'tắt'})}</button>
      </div>`:''}
      <div class="flash-nav">
      <button class="btn" data-act="flprev">${t('prev')}</button>
      <button class="btn" data-act="flnext">${t('next')}</button>
      </div></div></div>`;
  if(S.flashAuto){setTimeout(()=>{const b=document.querySelector('.flash-tools [data-act="vocabPlay"]');if(b)b.click();},180);}
  hydrateVi([v.back]);
}
/* ===== 首頁：課程卡片 + 近期待辦（NTU COOL 風格） ===== */
/* BOOKGRP_V972 照「教材」分組，不照團班。
   同一個團班可能同時在上兩套書（時代華語三＋當代中文課程一），
   照團班分就會混在同一個清單裡，學生會以為是同一本。
   時段還是照那本書實際在哪一個團班上的去拿；都不是團班就用學生自己的時段。 */
function courseList(){
  const OTHER=LT({zh:'其他教材',cn:'其他教材',en:'Other materials',vi:'Giáo trình khác'});
  const ls=myLessons();
  const by={},order=[];
  ls.forEach(l=>{
    const b=String((l&&l.textbook)||'').trim()||OTHER;
    if(!by[b]){by[b]=[];order.push(b);}
    by[b].push(l);});
  const grp=myGroups();
  const schedOf=(arr)=>{
    for(let i=0;i<grp.length;i++){
      const g=grp[i];
      if(arr.some(l=>((l.assigned_groups||[]).includes(g)))){
        const cm=classMetaOf(g);const s=fmtSched(cm.schedule);
        if(s)return {sub:s,cls:g};
        return {sub:'',cls:g};
      }
    }
    return {sub:fmtSched(S.me&&S.me.schedule)||'',cls:''};};
  const out=order.map(b=>{const arr=by[b];const sc=schedOf(arr);
    return {id:'B:'+b,kind:sc.cls?'grp':'solo',name:b,sub:sc.sub,cls:sc.cls,lessons:arr};});
  if(!out.length){
    const tb=(S.me&&S.me.textbook)||'';
    out.push({id:'S',kind:'solo',
      name:tb||LT({zh:'我的教材',cn:'我的教材',en:'My materials',vi:'Giáo trình của tôi'}),
      sub:fmtSched(S.me&&S.me.schedule)||'',lessons:[]});}
  return out;
}
function dueRows(){
  const t0=new Date();t0.setHours(0,0,0,0);
  const rows=[];
  myLessons().forEach(l=>{if(!answerableOf(l.id).length)return;const r=resultOf(l.id);
    if(r&&r.status==='done')return;
    const di=dueInfo(l.due_date);
    rows.push({lid:l.id,k:'les',/* DUE3_V965 種類：課 */
      title:''+(l.title||''),
      due:l.due_date||'',cls:di?di.cls:'badge-pending',lab:di?di.label:LT({zh:'未完成',cn:'未完成',en:'To do',vi:'Chưa làm'}),
      sort:di?di.sort:9999});});
  /* DUE_V688 待辦本來只看「課」，小考跟題庫練習不會出現 */
  try{(S.quizzes||[]).filter(qz=>assignedToMe(qz)).forEach(qz=>{
    if((S.quizResults||[]).some(r=>r&&r.quiz_id===qz.id))return;
    const di=dueInfo(qz.due_date);
    rows.push({lid:qz.id,k:'quiz',act:'startQuiz',title:'📝 '+(qz.title||''),due:qz.due_date||'',
      cls:di?di.cls:'badge-pending',lab:di?di.label:LT({zh:'未完成',cn:'未完成',en:'To do',vi:'Chưa làm'}),
      sort:di?di.sort:9999});});}catch(e){}
  try{lqpMine().forEach(a=>{if(lqpDoc(a.id))return;
    const di=dueInfo(a.due_date);
    rows.push({lid:a.id,k:'lqp',act:'startLqp',title:'🎯 '+(a.title||''),due:a.due_date||'',
      cls:di?di.cls:'badge-pending',lab:di?di.label:LT({zh:'未完成',cn:'未完成',en:'To do',vi:'Chưa làm'}),
      sort:di?di.sort:9999});});}catch(e){}
  /* WRITEHW_V1566 寫字作業：每個字都寫滿老師指定的次數才算做完 */
  try{wtMine().forEach(t=>{if(wtAllDone(t))return;
    const di=dueInfo(t.due_date);
    rows.push({lid:t.id,k:'write',act:'startWrite',
      title:'✍️ '+(t.title||LT({zh:'寫字作業',cn:'写字作业',en:'Writing practice',vi:'Luyện viết'})),
      due:t.due_date||'',
      cls:di?di.cls:'badge-pending',lab:di?di.label:LT({zh:'未完成',cn:'未完成',en:'To do',vi:'Chưa làm'}),
      sort:di?di.sort:9999});});}catch(e){}
  /* FREEHW_V1631 回家作業：還沒送出的才列 */
  try{fhMine().forEach(t=>{const d=fhDocOf(t.id);if(d&&(d.status==='submitted'||d.status==='reviewed'))return;
    const di=dueInfo(t.due_date);
    rows.push({lid:t.id,k:'fhw',act:'startFhw',title:'📝 '+(t.title||LT({zh:'回家作業',cn:'回家作业',en:'Homework',vi:'Bài tập về nhà'})),
      due:t.due_date||'',cls:di?di.cls:'badge-pending',lab:di?di.label:LT({zh:'未完成',cn:'未完成',en:'To do',vi:'Chưa làm'}),
      sort:di?di.sort:9999});});}catch(e){}
  /* GAMEHW_V1553 翻牌配對作業：玩完一輪就算做完了（紀錄在漢字紀錄的 rec.gt） */
  try{gtMine().forEach(t=>{if(gtMyRec(t.id))return;
    const di=dueInfo(t.due_date);
    rows.push({lid:t.id,k:'game',act:'startGame',title:'🃏 '+(t.title||LT({zh:'翻牌配對',cn:'翻牌配对',en:'Memory match',vi:'Lật thẻ ghép đôi'})),
      due:t.due_date||'',
      cls:di?di.cls:'badge-pending',lab:di?di.label:LT({zh:'未完成',cn:'未完成',en:'To do',vi:'Chưa làm'}),
      sort:di?di.sort:9999});});}catch(e){}
  rows.sort((a,b)=>a.sort-b.sort);
  return rows;
}
/* ══════ GAMEHW_V1553 翻牌配對作業（學生端） ══════
   作業單是 lessons 裡 kind:'gametask' 的那幾筆，老師在後台「漢字闖關」那一頁指派。
   做完沒做完看的是他自己的漢字紀錄（results 裡 kind:'hanzi' 那一筆）的 rec.gt[作業id]，
   那一筆是遊戲頁自己寫的，這邊只讀不寫。 */
function gtMine(){return (S.gameTasks||[]).filter(t=>t&&!t.deleted_at&&assignedToMe(t));}
/* ══════ WRITEHW_V1566 寫字作業（學生端） ══════
   Quinn：「教師設定『這個字要寫幾次』，學生自行練習後就好了」。
   作業單是 lessons 裡 kind:'writetask' 的那幾筆（老師在後台指派）；
   學生寫到第幾次記在 results 裡 kind:'wt' 的一筆（一份作業一筆，欄位 done={字:次數}）。
   兩條都是現成的路（跟手寫、註記同一種寫法），所以 Firestore 規則不用動。 */
function wtMine(){return (S.writeTasks||[]).filter(t=>t&&!t.deleted_at&&assignedToMe(t));}
function wtChars(t){return [...String((t&&t.chars)||'')].filter(c=>/[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/.test(c));}
function wtNeed(t){const n=Number((t&&t.times)||0);return (n>0&&n<=20)?n:3;}
function wtDocOf(tid){return (S.wts||[]).find(x=>x&&x.wt_task===tid)||null;}
function wtDoneMap(tid){const d=wtDocOf(tid);return (d&&d.done&&typeof d.done==='object')?d.done:{};}
function wtGot(tid,c){return Number(wtDoneMap(tid)[c])||0;}
function wtAllDone(t){if(!t)return false;const need=wtNeed(t),m=wtDoneMap(t.id);
  const cs=wtChars(t);if(!cs.length)return false;
  return cs.every(c=>(Number(m[c])||0)>=need);}
function wtLeft(t){const need=wtNeed(t),m=wtDoneMap(t.id);
  return wtChars(t).reduce((a,c)=>a+Math.max(0,need-(Number(m[c])||0)),0);}
/* 寫完一次：存回那一筆紀錄。沒登入／預覽模式不存。 */
async function wtBump(tid,c){
  try{
    const t=(S.writeTasks||[]).find(x=>x&&x.id===tid);if(!t||!c)return;
    const need=wtNeed(t);const d=wtDocOf(tid);
    const done=Object.assign({},(d&&d.done)||{});
    if((Number(done[c])||0)>=need)return;/* 已經寫滿就不再加 */
    done[c]=(Number(done[c])||0)+1;
    if(S.preview)   {if(d)d.done=done;return;}
    if(d&&d.id){await DB.update('results',d.id,{done:done,updated_at:new Date().toISOString()});d.done=done;}
    else{const doc=await DB.insert('results',{kind:'wt',wt_task:tid,done:done,
      uid:myUid(),student_id:(S.me||{}).id,updated_at:new Date().toISOString()});
      (S.wts=S.wts||[]).push(doc);}
  }catch(e){}
}
function gtMyRec(tid){
  try{const d=(S.results||[]).find(r=>r&&r.kind==='hanzi');
    return (d&&d.rec&&d.rec.gt&&d.rec.gt[tid])||null;}catch(e){return null;}}
/* ===== HOME_V802 首頁「接著上這一課」 =====
   首頁本來把課次整份列一次，跟「課程」頁重複。改成只告訴學生「現在該上哪一課」。 */
function homeTouchMap(){
  const m={};const put=(id,at)=>{if(!id||!at)return;const v=String(at);if(!m[id]||v>m[id])m[id]=v;};
  try{
    (S.results||[]).forEach(d=>put(d.lesson_id,d.updated_at||d.completed_at||d.saved_at||d.created_at));
    (S.discussions||[]).forEach(d=>put(d.disc_lesson,d.saved_at||d.updated_at||d.submitted_at||d.created_at));
    (S.gpracs||[]).forEach(d=>put(d.gprac_lesson,d.saved_at||d.updated_at||d.submitted_at||d.created_at));
    (S.sentences||[]).forEach(d=>put(d.sent_lesson,d.updated_at||d.submitted_at||d.created_at));
    (S.shadows||[]).forEach(d=>put(d.shadow_lesson,d.updated_at||d.submitted_at||d.created_at));
    (S.notes||[]).forEach(d=>put(d.note_lesson,d.updated_at||d.created_at));
  }catch(e){}
  return m;
}
/* TAUGHT_V803 老師點名的時候有選「這堂上了哪一課」，就以那個為準。
   回傳最後一堂有記課次、而且那一課學生看得到的記錄。 */
function lastTaught(ls){
  const log=(Array.isArray(S.me&&S.me.class_log)?S.me.class_log:[]).slice()
    .filter(e=>e&&e.date&&e.lesson)
    .sort((a,b)=>String(a.date).localeCompare(String(b.date))||String(a.start||'').localeCompare(String(b.start||'')));
  for(let i=log.length-1;i>=0;i--){
    const hit=ls.filter(l=>l.id===log[i].lesson)[0];
    if(hit)return {l:hit,at:log[i].date};
  }
  return null;
}
function homeResume(ls){
  if(!ls||!ls.length)return null;
  const tm=homeTouchMap();const any=Object.keys(tm).length>0;
  /* 0. 老師上一堂點名記的那一課 —— 最準，優先 */
  const tg=lastTaught(ls);
  if(tg){
    if(!lessonDone(tg.l))return {l:tg.l,why:'taught',at:tg.at};
    /* 那一課的作業都做完了，就往「後面」還沒做完的那一課走（不會倒退回第一課） */
    const nx=ls.filter(l=>(l.order_index||0)>(tg.l.order_index||0)&&!lessonDone(l))[0];
    if(nx)return {l:nx,why:'next'};
    if(ls.every(l=>lessonDone(l)))return {l:tg.l,why:'all'};
    return {l:tg.l,why:'taught',at:tg.at};
  }
  /* 1. 最近碰過、可是還沒做完的那一課 */
  let best=null,bt='';
  ls.forEach(l=>{const at=tm[l.id];if(at&&!lessonDone(l)&&at>bt){bt=at;best=l;}});
  if(best)return {l:best,why:'resume'};
  /* 2. 第一課還沒完成的 */
  const nd=ls.filter(l=>!lessonDone(l))[0];
  if(nd)return {l:nd,why:any?'next':'start'};
  /* 3. 全部完成了，把最後一課拿出來複習 */
  return {l:ls[ls.length-1],why:'all'};
}
function homeProg(ls){
  let tot=0,fin=0;
  (ls||[]).forEach(l=>{let n=0;try{n=modItems(l).length;}catch(e){n=0;}
    tot+=n;if(lessonDone(l))fin+=n;});
  return {tot:tot,fin:fin,pct:tot?Math.round(fin/tot*100):0};
}
function homeHeroHtml(ls,QL){
  const r=homeResume(ls);if(!r)return '';
  const lab={taught:{zh:'上次上到這一課',cn:'上次上到这一课',en:'Last lesson in class',vi:'Buổi trước học bài này'},
             resume:{zh:'繼續上次的課',cn:'继续上次的课',en:'Pick up where you left off',vi:'Học tiếp bài đang dở'},
             next:{zh:'接著上這一課',cn:'接着上这一课',en:'Next up',vi:'Bài tiếp theo'},
             start:{zh:'從這一課開始',cn:'从这一课开始',en:'Start here',vi:'Bắt đầu từ đây'},
             all:{zh:'都上完了 🎉 複習一下',cn:'都上完了 🎉 复习一下',en:'All done 🎉 Time to review',vi:'Xong hết 🎉 Ôn lại nào'}}[r.why];
  let its=[];try{its=modItems(r.l);}catch(e){its=[];}
  const chips=its.slice(0,4).map(it=>'<span class="hg-chip">'+it.ic+' '+esc(it.t)+'</span>').join('');
  const p=homeProg(ls);
  const card='<div class="card hero-go" data-act="openLessonView" data-id="'+esc(r.l.id)+'">'
    +'<div class="hg-lb">'+esc(LT(lab))+'</div>'
    +'<div class="hg-t">'+esc(lesTitle(r.l))+'</div>'
    +'<div class="hg-s">'+esc([r.l.textbook||'',(r.why==='taught'&&r.at)?(LT({zh:'老師 ',cn:'老师 ',en:'Taught ',vi:'Giáo viên dạy '})+r.at):''].filter(Boolean).join(' · '))+'</div>'
    +(chips?'<div class="hg-chips">'+chips+'</div>':'')
    +'<div class="hg-go"><span class="btn btn-accent">'+esc(QL.go)+' →</span></div>'
    +'</div>';
  const prog=p.tot?('<div class="card hg-prog">'
    +'<div class="hg-pl"><b>'+esc(LT({zh:'學習進度',cn:'学习进度',en:'My progress',vi:'Tiến độ của tôi'}))+'</b>'
    +'<span class="hint">'+esc(LT({zh:'已完成',cn:'已完成',en:'Done',vi:'Đã xong'}))+' '+p.fin+' / '+p.tot+'</span></div>'
    +'<div class="hg-bar"><i style="width:'+p.pct+'%"></i></div>'
    +'<b class="hg-pct">'+p.pct+'%</b></div>'):'';
  return card+prog;
}
function homeAnnHtml(course){
  let anns=[];
  try{anns=(S.announcements||[]).filter(annMine)/* ANNFIX_V1457 */
    .sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));}catch(e){anns=[];}
  if(!anns.length)return '';
  const cid=esc((course&&course.id)||'');
  const rows=anns.slice(0,3).map(a=>{
    /* ANNFIX_V1457 沒標題的公告：把內容當成那一行的主字，不要留一行空的粗體 */
    const _t=annTitle(a);
    const _b=annText(a).replace(/\s+/g,' ').trim();
    const cut=(x)=>x.length>58?(x.slice(0,58)+'…'):x;
    return '<div class="todo" data-act="goAnn" data-id="'+cid+'">'
      +'<span class="badge badge-pending">📣</span>'
      +'<span class="tt"><b>'+esc(_t||cut(_b))+'</b>'
      +((_t&&_b)?'<small>'+esc(cut(_b))+'</small>':'')+'</span></div>';}).join('');
  return '<div class="pg-h" style="margin:18px 0 10px"><h2 style="font-size:16px">📣 '
      +esc(LT({zh:'老師公告',cn:'老师公告',en:'Announcements',vi:'Thông báo của giáo viên'}))+'</h2></div>'
    +'<div class="card" style="padding:0">'+rows+'</div>'
    +(anns.length>3?('<div style="margin-top:8px;text-align:right"><button class="btn btn-sm" data-act="goAnn" data-id="'+cid+'">'
      +esc(LT({zh:'看全部公告',cn:'看全部公告',en:'All announcements',vi:'Xem tất cả'}))+' →</button></div>'):'');
}
function renderHome(){
  document.body.classList.remove('notes-active');
  const L=S.lang||'zh';
  /* DUE2_V964 多兩個字：沒有截止日的練習放到「還沒做完」，不要跟「快到期」混在一起 */
  const T=({zh:{hi:'你好',todo:'近期待辦',none:'目前沒有待辦，很棒！',go:'去作答',cs:'我的教材',grp:'團班',solo:'一對一',todo2:'還沒做完',none2:'都做完了'},
            cn:{hi:'你好',todo:'近期待办',none:'目前没有待办，很棒！',go:'去作答',cs:'我的教材',grp:'团班',solo:'一对一',todo2:'还没做完',none2:'都做完了'},
            en:{hi:'Hi',todo:'Due soon',none:'Nothing due. Nice work!',go:'Start',cs:'My materials',grp:'Class',solo:'1-on-1',todo2:'Not finished',none2:'All done'},
            vi:{hi:'Xin chào',todo:'Sắp đến hạn',none:'Không có bài nào đến hạn. Tuyệt!',go:'Làm bài',cs:'Giáo trình của tôi',grp:'Lớp',solo:'1 kèm 1',todo2:'Chưa làm xong',none2:'Đã làm xong hết'}})[L]
        ||{hi:'你好',todo:'近期待辦',none:'目前沒有待辦，很棒！',go:'去作答',cs:'我的教材',grp:'團班',solo:'一對一',todo2:'還沒做完',none2:'都做完了'};
  const cs=courseList();
  /* CSCOLOR_V1451 Quinn：「不是說顏色要根據我的官網嗎？」——對，V1443 那組沒照。
     官網（index.html）的色票只有五個：--primary #1E4C86、--primary-d #143A6B、
     --teal #0F2740、--teal-d #16334F、--gold #9C7D2A，四個藍一個金。
     完全照它走的話六本書會有四本是藍的，又回到「分不出來」的原點。
     折衷：六個收尾色裡有四個直接用官網色票（金、primary-d、teal-d、teal），
     另外兩個（磚紅、松綠）壓到跟官網同樣的暗度和低彩度，站在一起是同一套。
     第一本維持偏紅，因為那本她本來就喜歡。 */
  /* CSCOLOR_V1452 V1451 那組排出來一看，第 4、5、6 張（primary-d / teal-d / teal）
     三張都是深藍，縮成課程清單上那顆小方塊之後根本分不出來。
     這版把七個色（官網五色＋磚紅、松綠）的所有兩兩組合都算過一次，
     挑出「六張彼此距離最遠」的那一組：最接近的兩張 ΔE 從 2.7 拉到 21.2。
     深藍只留一張，後兩張改用暖色收尾（赭、橄欖）。起點一律用暗色，
     萬一版面改回大卡片、左上角要放「一對一／小班」白膠囊也壓得住。 */
  const G=['linear-gradient(135deg,#1E4C86,#8C3A3F)',   /* 藍→磚紅 */
           'linear-gradient(135deg,#1E4C86,#9C7D2A)',   /* 藍→官網 --gold */
           'linear-gradient(135deg,#1E4C86,#2F6450)',   /* 藍→松綠 */
           'linear-gradient(135deg,#1E4C86,#143A6B)',   /* 藍→官網 --primary-d（純深藍） */
           'linear-gradient(135deg,#8C3A3F,#9C7D2A)',   /* 磚紅→金（赭） */
           'linear-gradient(135deg,#2F6450,#9C7D2A)'];  /* 松綠→金（橄欖） */
  const annN=(S.announcements||[]).filter(annMine).length;/* ANNFIX_V1457 */
  const cards=cs.map((c,i)=>{
    const wN=c.lessons.filter(l=>{const r=resultOf(l.id);return answerableOf(l.id).length&&!(r&&r.status==='done');}).length;
    /* BOOKCOVER_V1459 有封面就放封面，沒有就維持漸層色塊 */
    const _cv=bookCoverOf(c.name);
    const _top=_cv
      ? '<div class="ccard-top has-cover" style="background-image:url('+esc(_cv)+')"><span class="tg">'+esc(c.kind==='grp'?T.grp:T.solo)+'</span></div>'
      : '<div class="ccard-top" style="background:'+G[i%G.length]+'"><span class="tg">'+esc(c.kind==='grp'?T.grp:T.solo)+'</span></div>';
    return '<div class="ccard" data-act="openCourse" data-id="'+esc(c.id)+'">'
      +_top
      +'<div class="ccard-b"><h3>'+esc(c.name)+'</h3>'+(c.sub?'<div class="m">'+esc(c.sub)+'</div>':'')+'</div>'
      /* CCARDF_V978 本來這裡有 📣✍️📁📈 四個小圖示。它們不是按鈕、按了沒反應，
         其中兩個永遠是灰的，另外兩個只是「有沒有新東西」的小點，沒有字也看不懂在說什麼。
         整張卡片點下去本來就會進這個課程，所以拿掉。 */
      +'</div>';}).join('');
  /* DUE2_V964 有截止日的才叫「近期待辦」；沒設截止日的另外放，不然標題在說謊 */
  const _drAll=dueRows();
  const _mkTodo=(arr)=>arr.map(r=>'<div class="todo" data-act="'+esc(r.act||'openLesson')+'" data-id="'+esc(r.lid)+'">'
      +'<span class="badge '+esc(r.cls)+'">'+esc(r.lab)+'</span>'
      +'<span class="tt"><b>'+esc(r.title)+'</b>'+(r.due?'<small>'+esc(r.due)+'</small>':'')+'</span>'
      +'<span class="btn btn-sm btn-accent">'+esc(T.go)+'</span></div>').join('');
  const _drDue=_drAll.filter(r=>r.due).slice(0,6);
  /* DUE3_V965 沒設截止日的「課」不進這一欄——課住在「我的課程」裡，
     進度在那邊看得到；右邊只放老師真的交代下來的東西。 */
  const _drNo=_drAll.filter(r=>!r.due&&r.k!=='les').slice(0,6);
  const todo=_drDue.length?_mkTodo(_drDue)
    :'<div class="todo"><span class="tt"><b>🎉 '+esc(T.none)+'</b></span></div>';
  const todo2=_drNo.length
    ?('<div class="pg-h" style="margin:16px 0 10px"><h2>✍️ '+esc(T.todo2)+'</h2></div>'
      +'<div class="card" style="padding:0">'+_mkTodo(_drNo)+'</div>')
    :'';
  const nx=classUpcomingHtml()||'';
  /* 只有一個課程時不必再讓學生「選課」，改成直接把課次和快速入口放在主欄 */
  const one=(cs.length<=1);
  const QL=({zh:{go:'開始上課',les:'課次',w:'我的作業',m:'錯題本',g:'我的成績',f:'老師給我的檔案',more:'看全部課次'},
             cn:{go:'开始上课',les:'课次',w:'我的作业',m:'错题本',g:'我的成绩',f:'老师给我的档案',more:'看全部课次'},
             en:{go:'Start learning',les:'Lessons',w:'My homework',m:'Mistakes',g:'My grades',f:'Files from teacher',more:'See all lessons'},
             vi:{go:'Vào học',les:'Bài học',w:'Bài của tôi',m:'Sổ lỗi',g:'Điểm của tôi',f:'Tài liệu giáo viên gửi',more:'Xem tất cả bài'}})[L]
        ||{go:'開始上課',les:'課次',w:'我的作業',m:'錯題本',g:'我的成績',f:'老師給我的檔案',more:'看全部課次'};
  let mainBlock;
  if(!one){
    /* ANNFIX_V1457 公告摘要本來只有「只有一門課」的學生看得到。
       課程多的學生一登入就是這一塊，完全看不到公告。兩邊都放。 */
    mainBlock='<div class="pg-h" style="margin:0 0 10px"><h2 style="font-size:16px">📚 '+esc(T.cs)+'</h2></div><div class="cgrid">'+cards+'</div>'
      +homeAnnHtml(cs[0]);
  }else{
    const myLs=sortLes((cs[0]&&cs[0].lessons)||[]);
    const _fN=(MYFILES||[]).filter(f=>f&&f.url).length;
    /* HOME_V802 課次清單搬回「課程」頁，首頁只放「接著上這一課」＋進度＋公告＋檔案 */
    mainBlock=homeHeroHtml(myLs,QL)+homeAnnHtml(cs[0])+(_fN?myFilesHtml():'');
  }
  /* DUE_V688 到期提醒本來只出現在「作業」頁，但學生一登入是停在首頁，
     常常整條沒看到。首頁也放一條，而且放在最上面。 */
  const _hb=dueBanner();
  const _nb=(function(){const d=dueCounts();
    if((d.overdue||d.soon)&&('Notification'in window)&&Notification.permission==='default')
      return '<div class="notify-bar"><button class="nb-item" data-act="enableNotify">🔔 '
        +esc(LT({zh:'開啟到期提醒',cn:'开启到期提醒',en:'Turn on reminders',vi:'Bật nhắc hạn'}))+'</button></div>';
    return '';})();
  /* STUVI_V993 首頁的招呼語也是全形逗號，跟右上角那一句一起改 */
  const _sep2=((L==='zh'||L==='cn')?'，':', ');
  $('#screen').innerHTML='<div class="pg-h"><h2>'+esc(T.hi)+_sep2+esc((S.me&&S.me.name)||'')+' 👋</h2></div>'+_hb+_nb
    +'<div class="home2"><div class="h-main">'
      +mainBlock
    +'</div><aside class="h-side">'
      +'<div class="pg-h" style="margin:0 0 10px"><h2>⏰ '+esc(T.todo)+'</h2></div>'
      +'<div class="card" style="padding:0">'+todo+'</div>'
      +todo2
      +(nx||('<div class="card up-card" style="margin-top:14px">'+lvBtnHtml()+'</div>'))/* LEAVEREQ_V1204 */
    +'</aside></div>';
  convScreen();
}
function renderInfo(){
  document.body.classList.remove('notes-active');
  const L=S.lang||'zh';
  const D={zh:{h:'我的資訊',links:'快速連結',room:'進入上課教室',roomS:'Google Meet · 點一下直接上課',
              drive:'Drive 資料',driveS:'講義、音檔等補充教材',cls:'我的班級',clsName:'班級',clsTime:'上課時間',clsBook:'教材',
              pay:'繳費記錄',days:'上課記錄',n:'筆',cnt:'堂',none:'目前還沒有資訊，老師設定後會出現在這裡。',open:'開啟'},
         cn:{h:'我的资讯',links:'快速链接',room:'进入上课教室',roomS:'Google Meet · 点一下直接上课',
              drive:'Drive 资料',driveS:'讲义、音档等补充教材',cls:'我的班级',clsName:'班级',clsTime:'上课时间',clsBook:'教材',
              pay:'缴费记录',days:'上课记录',n:'笔',cnt:'堂',none:'目前还没有资讯。',open:'打开'},
         en:{h:'My info',links:'Quick links',room:'Enter classroom',roomS:'Google Meet · one tap to join',
              drive:'Drive files',driveS:'Handouts and audio',cls:'My class',clsName:'Class',clsTime:'Schedule',clsBook:'Textbook',
              pay:'Payments',days:'Attendance',n:'',cnt:'',none:'Nothing here yet.',open:'Open'},
         vi:{h:'Thông tin của tôi',links:'Liên kết nhanh',room:'Vào lớp học',roomS:'Google Meet · bấm để vào lớp',
              drive:'Tài liệu Drive',driveS:'Tài liệu, file nghe bổ sung',cls:'Lớp của tôi',clsName:'Lớp',clsTime:'Lịch học',clsBook:'Giáo trình',
              pay:'Học phí',days:'Buổi đã học',n:'',cnt:'',none:'Chưa có thông tin.',open:'Mở'}}[L]||null;
  const T=D||{h:'我的資訊',links:'快速連結',room:'進入上課教室',roomS:'Google Meet',drive:'Drive 資料',driveS:'補充教材',
              cls:'我的班級',clsName:'班級',clsTime:'上課時間',clsBook:'教材',pay:'繳費記錄',days:'上課記錄',n:'筆',cnt:'堂',none:'目前還沒有資訊。',open:'開啟'};
  const css='<style>'
    +'.ip-wrap{max-width:none;width:100%}'
    +'#screen:has(>.ip-wrap){max-width:none}'
    +'.ip-card{background:var(--card,#fff);border:1px solid var(--line);border-radius:14px;padding:0;margin:0 0 12px;overflow:hidden}'
    +'.ip-h{display:flex;align-items:center;gap:8px;padding:13px 16px;font-weight:700;font-size:15px;color:var(--ink);border-bottom:1px solid var(--line)}'
    +'.ip-h .ip-n{margin-left:auto;background:var(--accent-soft);color:var(--accent);border-radius:999px;padding:1px 9px;font-size:12px;font-weight:700}'
    +'.ip-body{padding:6px 16px 12px}'
    +'.ip-link{display:flex;align-items:center;gap:12px;padding:13px 16px;text-decoration:none;color:inherit;border-bottom:1px solid var(--line)}'
    +'.ip-link:last-child{border-bottom:0}'
    +'.ip-link:hover{background:var(--accent-soft)}'
    +'.ip-ic{width:38px;height:38px;flex:none;border-radius:11px;background:var(--accent-soft);display:flex;align-items:center;justify-content:center;font-size:19px}'
    +'.ip-tx{min-width:0;flex:1}.ip-tx b{display:block;font-size:15px}.ip-tx small{color:var(--muted);font-size:12.5px}'
    +'.ip-go{color:var(--accent);font-weight:700;flex:none}'
    +'.ip-row{display:flex;gap:12px;padding:9px 16px;border-bottom:1px dashed var(--line);align-items:flex-start}'
    +'.ip-row:last-child{border-bottom:0}'
    +'.ip-k{width:84px;flex:none;color:var(--muted);font-size:13.5px}'
    +'.ip-v{flex:1;font-weight:600;font-size:14.5px;word-break:break-word}'
    +'.ip-card>summary{display:flex;align-items:center;gap:8px;padding:13px 16px;font-weight:700;font-size:15px;cursor:pointer;list-style:none}'
    +'.ip-card>summary::-webkit-details-marker{display:none}'
    +'.ip-card>summary::after{content:"\u25be";margin-left:auto;color:var(--muted);transition:transform .15s}'
    +'.ip-card[open]>summary::after{transform:rotate(180deg)}'
    +'.ip-card[open]>summary{border-bottom:1px solid var(--line)}'
    +'.ip-card>summary .ip-n{background:var(--accent-soft);color:var(--accent);border-radius:999px;padding:1px 9px;font-size:12px}'
    /* IPH_V1455 Quinn：「我的資訊這邊，字爲什麼比其他分頁小？」
       量出來這一頁的大標是 21px，其他四頁都是 23px，而且少了 --serif。
       原因是這一頁自己寫了 .ip-head，沒有掛全站的 .pg-h。
       改成跟別頁共用 .pg-h，字級和字體都不用在這裡再寫一次。 */
    /* IPH2_V1467 Quinn：「我的資訊下面的框子跟其他的框子有稍微移位」。
       量出來是上下差，不是左右（左右兩邊都是 L24 W1037，一模一樣）：
         我的成績  大標 top 139、框 top 187（.pg-h 的 margin 2px / 18px）
         我的資訊  大標 top 137、框 top 181（.ip-head 把 margin 蓋成 0 / 14px）
       大標高 2px、框高 6px。V1455 修字級的時候把 .pg-h 掛上來了，
       卻留著這一行自己的 margin，所以字對齊了、位置還是偏。整行拿掉，
       margin 跟全站的 .pg-h 一樣就好。 */
    +'.ip-head .hint{margin-top:3px}'
    +'</style>';
  const blocks=[];
  // 快速連結
  const meet=myMeetUrl(),dl=driveLinks();
  const links=[];
  if(meet)links.push('<a class="ip-link" href="'+esc(meet)+'" target="_blank" rel="noopener"><span class="ip-ic">\ud83c\udfa5</span><span class="ip-tx"><b>'+esc(T.room)+'</b><small>'+esc(T.roomS)+'</small></span><span class="ip-go">\u2192</span></a>');
  dl.forEach(l=>{links.push('<a class="ip-link" href="'+esc(l.u)+'" target="_blank" rel="noopener"><span class="ip-ic">\ud83d\udcc1</span><span class="ip-tx"><b>'+esc(T.drive)+(l.label?('\uff08'+esc(l.label)+'\uff09'):'')+'</b><small>'+esc(T.driveS)+'</small></span><span class="ip-go">\u2192</span></a>');});
  if(links.length)blocks.push('<div class="ip-card"><div class="ip-h">\ud83d\udd17 '+esc(T.links)+'</div>'+links.join('')+'</div>');
  // 我的班級
  const grp=myGroups();
  if(grp.length){
    const rows=grp.map(g=>{const cm=classMetaOf(g);const s=fmtSched(cm.schedule);const r=[];
      r.push('<div class="ip-row"><span class="ip-k">'+esc(T.clsName)+'</span><span class="ip-v">'+esc(g)+'</span></div>');
      if(s)r.push('<div class="ip-row"><span class="ip-k">'+esc(T.clsTime)+'</span><span class="ip-v">'+esc(s)+'</span></div>');
      if(cm.textbook)r.push('<div class="ip-row"><span class="ip-k">'+esc(T.clsBook)+'</span><span class="ip-v">'+esc(cm.textbook)+'</span></div>');
      return r.join('');}).join('');
    blocks.push('<div class="ip-card"><div class="ip-h">\ud83d\udc65 '+esc(T.cls)+'</div>'+rows+'</div>');
  }
  // 待繳費用（老師打開繳費提醒才會出現）
  const due=dueCardHtml();if(due)blocks.push(due);
  // 繳費提醒訊息＋收款 QR（原本散在課程／作業頁，現在只留在這裡）
  const pc=payCardHtml();if(pc)blocks.push(pc);
  try{const pp=ppCardHtml();if(pp)blocks.push(pp);}catch(e){}/* PAYPROOF_V2046 */
  // 繳費記錄
  const pl=payLogHtml(true);
  if(pl){const n=(Array.isArray(S.me&&S.me.payments)?S.me.payments:[]).filter(p=>p&&(p.date||p.amount!=null)).length;
    blocks.push('<details class="ip-card"><summary>\ud83e\uddfe '+esc(T.pay)+' <span class="ip-n">'+n+(T.n?(' '+T.n):'')+'</span></summary><div class="ip-body">'+pl+'</div></details>');}
  // 上課記錄
  const cd=classDaysHtml(true);
  if(cd){const n=(Array.isArray(S.me&&S.me.class_log)?S.me.class_log:[]).filter(e=>e&&e.date).length;
    blocks.push('<details class="ip-card"><summary>\ud83d\uddd3 '+esc(T.days)+' <span class="ip-n">'+n+(T.cnt?(' '+T.cnt):'')+'</span></summary><div class="ip-body">'+cd+'</div></details>');}
  const head='<div class="pg-h ip-head"><h2>\u2139\ufe0f '+esc(T.h)+'</h2></div>';
  $('#screen').innerHTML='<div class="ip-wrap">'+css+head+(blocks.length?blocks.join(''):emptyHtml('\u2139\ufe0f',T.h,T.none))+'</div>';
  convScreen();
}
function renderGrades(){
  const _gh='<div class="pg-h"><h2>📈 '+esc(t('navGrades'))+'</h2></div>';
  const ls=myLessons().filter(l=>answerableOf(l.id).length);
  if(!ls.length){$('#screen').innerHTML=_gh+emptyHtml('📈',t('noGrades'),t('noGradesSub'));return;}
  /* PEND_V1455 本來不管批改完沒有，一律印「20/28」配一個「進行中」的標籤，
     學生看起來就是一個已經定案的分數。要人工批改的題在老師批改前都算 0 分，
     所以這裡要講出「還有幾題在等批改」，分數也標成暫計。 */
  const waitOf=(l,r)=>{ if(!r||r.status!=='pending')return 0;
    const _a=(r&&r.answers)||{};
    const mq=questionsOf(l.id).filter(q=>q.type!=='note'&&isManualQ(q,_a[q.id])).length;/* AUTOFILL_V1458 */
    return Math.max(0,mq-Object.keys((r&&r.manual)||{}).length); };
  const rows=ls.map(l=>{const r=resultOf(l.id),done=r&&r.status==='done',qn=answerableOf(l.id).length;
    const w=waitOf(l,r),pend=!!(r&&r.status==='pending');
    return `<tr><td>${esc(l.title)}</td>
      <td>${done?`<span class="badge badge-ok">${t('sDone')}</span>`
            :(pend?`<span class="badge badge-soon">⏳ ${esc(th('pending'))}</span>`
            :(r?`<span class="badge badge-soon">${t('sDoing')}</span>`:`<span class="badge badge-pending">${t('sTodo')}</span>`))}</td>
      <td>${r?(pend?`<b>${r.score}/${r.total||qn}</b>${w?`<div class="hint">${esc(LT({zh:'還有 '+w+' 題等老師批改',cn:'还有 '+w+' 题等老师批改',en:w+' still to be graded',vi:'còn '+w+' câu chờ chấm'}))}</div>`:''}`
                   :`<b>${r.score}/${r.total||qn}</b>`):'<b>—</b>'}</td>
      <td>${(r&&r.answers&&Object.keys(r.answers).length)?`<button class="btn btn-sm" data-act="reviewLesson" data-id="${esc(l.id)}">👁 ${esc(LT({zh:'看作答',cn:'看作答',en:'See answers',vi:'Xem bài làm'}))}</button>`:''}</td></tr>`;}).join('');
  const fbCards=ls.map(l=>{const r=resultOf(l.id);if(!r||(!r.comment&&!(r.feedback&&Object.keys(r.feedback).length)))return '';
    const qs=questionsOf(l.id);
    const perQ=qs.map((q,i)=>{const c=(r.feedback||{})[q.id];if(!c)return '';
      return `<div class="fb-q"><div class="fb-qh">${t('q')} ${i+1}　<span class="fb-prompt">${esc((q.prompt||'').replace(/[_＿]{2,}/g,'＿').slice(0,36))}</span></div><div class="fb-c">💬 ${esc(fbTxt(c))}</div></div>`;}).filter(Boolean).join('');
    return `<div class="card fb-card"><div class="fb-title">📝 ${esc(l.title)}</div>${r.comment?`<div class="fb-overall">${esc(r.comment)}</div>`:''}${perQ}</div>`;}).filter(Boolean).join('');
  $('#screen').innerHTML=_gh+`<div class="card"><div style="overflow:auto"><table class="matrix">
    <thead><tr><th>${t('navContent')}</th><th></th><th>${t('score')}</th><th></th></tr></thead><tbody>${rows}</tbody></table></div></div>`+fbCards;
}
function mistSrcLabel(src){return ({wb:'📒 作業簿',quiz:'📝 小考',prac:'✍️ 課文練習',gprac:'📐 語法練習'}[src])||'📕';}
function mistStageLabel(it){const n=(it.stage||0);const d=MIST_STEPS[n];return it.mastered?wbL({zh:'已熟練',cn:'已熟练',en:'Mastered',vi:'Đã thuộc'}):(wbL({zh:'第 '+(n+1)+' 輪',cn:'第 '+(n+1)+' 轮',en:'Round '+(n+1),vi:'Vòng '+(n+1)})+(d?('・'+d+wbL({zh:' 天後再考',cn:' 天后再考',en:'d gap',vi:' ngày'})):''));}
function renderWrong(){
  const due=mistDue(),act=mistActive(),all=mistItems();
  const mastered=all.filter(x=>x.mastered).length;
  const wq=wrongQuestions();
  if(!all.length&&!wq.length){$('#screen').innerHTML=emptyHtml('🎉',t('noWrong'),t('noWrongSub'));return;}
  const L=x=>wbL(x);
  let html='';
  html+=`<div class="card" style="text-align:center;margin-bottom:12px">
    <div style="font-size:34px">📕</div><h3 style="margin:6px 0">${L({zh:'錯題本',cn:'错题本',en:'Mistake notebook',vi:'Sổ lỗi sai'})}</h3>
    <div class="meta" style="justify-content:center;flex-wrap:wrap">
      <span><b style="color:${due.length?'#A33227':'inherit'}">${due.length}</b> ${L({zh:'題今天要複習',cn:'题今天要复习',en:'due today',vi:'câu cần ôn hôm nay'})}</span>
      <span>${act.length} ${L({zh:'題還在練',cn:'题还在练',en:'in progress',vi:'đang luyện'})}</span>
      <span>${mastered} ${L({zh:'題已熟練',cn:'题已熟练',en:'mastered',vi:'đã thuộc'})}</span></div>
    <div style="margin-top:14px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap">
      ${due.length?`<button class="btn btn-accent" data-act="mistStart">${L({zh:'開始複習',cn:'开始复习',en:'Start review',vi:'Bắt đầu ôn'})}（${due.length}）</button>`:''}
      ${act.length?`<button class="btn ${due.length?'':'btn-accent'}" data-act="mistPractice">${L({zh:'現在先練一次',cn:'现在先练一次',en:'Practice now',vi:'Luyện ngay'})}</button>`:''}
    </div>
    ${due.length?'':`<div class="hint" style="margin-top:8px">${L({zh:'今天沒有到期的題，做得很好！想先練也可以，按上面那顆，練習不會影響複習的時間。',cn:'今天没有到期的题，做得很好！想先练也可以，按上面那颗，练习不会影响复习的时间。',en:'Nothing due today. You can still practise early; it will not change the schedule.',vi:'Hôm nay không có câu nào. Bạn vẫn có thể luyện trước, lịch ôn không thay đổi.'})}</div>`}
    <div class="hint" style="margin-top:8px">${L({zh:'答錯的題會在 3 天、7 天、15 天後各回來一次，三次都答對才算熟練。',cn:'答错的题会在 3 天、7 天、15 天后各回来一次，三次都答对才算熟练。',en:'A missed item comes back after 3, 7 and 15 days.',vi:'Câu sai sẽ quay lại sau 3, 7 và 15 ngày.'})}</div></div>`;
  if(act.length){
    const rows=act.slice().sort((a,b)=>String(a.due).localeCompare(String(b.due))).map(it=>{
      const dueNow=String(it.due||'')<=_today();
      return `<div class="dash-row" style="flex-wrap:wrap;align-items:flex-start">
        <span class="wb-tag">${esc(mistSrcLabel(it.src))}</span>
        <b style="flex:1;min-width:160px">${esc(it.q||it.k)}</b>
        <span class="badge ${dueNow?'badge-overdue':'badge-soon'}">${dueNow?L({zh:'今天',cn:'今天',en:'Today',vi:'Hôm nay'}):esc(it.due)}</span>
        <div style="flex-basis:100%;margin-top:2px" class="hint">${esc(it.title||'')}　·　${esc(mistStageLabel(it))}</div></div>`;}).join('');
    html+=`<details class="card"${due.length?'':' open'}><summary><b>${L({zh:'全部錯題',cn:'全部错题',en:'All items',vi:'Tất cả'})}</b> <span class="hint">（${act.length}）</span></summary><div style="margin-top:8px">${rows}</div></details>`;
  }
  if(wq.length)html+=`<div class="card" style="margin-top:12px;text-align:center"><b>${L({zh:'課文練習答錯的題',cn:'课文练习答错的题',en:'Missed practice questions',vi:'Câu sai trong bài luyện'})}</b>
    <div class="hint" style="margin:6px 0">${wq.length} ${t('toReview')}</div>
    <button class="btn" data-act="openWrong">${t('wrongRetry')}</button></div>`;
  $('#screen').innerHTML=html;
}
/* ---- 錯題複習流程 ---- */
let MREV=null;
function mistNorm(x){return String(x==null?'':x).trim().toLowerCase().replace(/\s+/g,'').replace(/[，。？！；：、,.?!;:'’‘"]/g,'');}
function renderMist(){
  const m=MREV;if(!m){S.section='wrong';$('#screen').dataset.mode='';renderSection();return;}
  const L=x=>wbL(x);
  if(m.idx>=m.list.length){
    $('#screen').innerHTML=`<div class="card" style="text-align:center"><div style="font-size:40px">🎉</div>
      <h3 style="margin:8px 0">${L({zh:'今天的錯題複習完了',cn:'今天的错题复习完了',en:'All done for today',vi:'Xong rồi'})}</h3>
      <div class="meta" style="justify-content:center"><span>${m.right} / ${m.list.length} ${L({zh:'答對',cn:'答对',en:'correct',vi:'đúng'})}</span></div>
      <button class="btn btn-primary" style="margin-top:14px" data-act="mistExit">${L({zh:'回錯題本',cn:'回错题本',en:'Back',vi:'Quay lại'})}</button></div>`;
    return;}
  const it=m.list[m.idx];const selfMode=!String(it.c||'').trim();
  const prog=`<div class="hint" style="text-align:center;margin-bottom:8px">${m.idx+1} / ${m.list.length}　·　${esc(mistSrcLabel(it.src))} ${esc(it.title||'')}${m.practice?('　·　'+esc(L({zh:'練習模式・不計入排程',cn:'练习模式・不计入排程',en:'Practice only',vi:'Chỉ luyện tập'}))):''}</div>`;
  let body;
  if(selfMode){
    body=`<div class="wb-q"><div class="wb-qt" style="font-size:18px">${annotate(String(it.q||''))}</div></div>
      ${it.a?`<div class="hint" style="margin-top:8px">${L({zh:'你當時寫的',cn:'你当时写的',en:'What you wrote',vi:'Bạn đã viết'})}：</div><div class="sw-a">${esc(it.a)}</div>`:''}
      ${m.checked?`<div class="q-feedback ok" style="margin-top:10px">${esc(it.fb||L({zh:'再看一次，確定自己會了。',cn:'再看一次，确定自己会了。',en:'Look again and make sure you have it.',vi:'Xem lại cho chắc.'}))}</div>
        <div style="display:flex;gap:8px;margin-top:12px;justify-content:center;flex-wrap:wrap">
          <button class="btn btn-primary" data-act="mistSelf" data-id="1">${L({zh:'我記住了',cn:'我记住了',en:'I got it',vi:'Tôi nhớ rồi'})}</button>
          <button class="btn" data-act="mistSelf" data-id="0">${L({zh:'還不熟',cn:'还不熟',en:'Not yet',vi:'Chưa thuộc'})}</button></div>`
        :`<button class="btn btn-primary" style="margin-top:12px" data-act="mistReveal">${L({zh:'看提示',cn:'看提示',en:'Show hint',vi:'Xem gợi ý'})}</button>`}`;
  }else{
    body=`<div class="wb-q"><div class="wb-qt" style="font-size:18px">${annotate(String(it.q||''))}</div></div>
      ${m.checked?`<div class="wb-filled">${esc(m.val||'（未作答）')}${m.ok?'<span class="wb-mk ok">✓</span>':'<span class="wb-mk no">✗</span>'}</div>
        <div class="q-feedback ${m.ok?'ok':'no'}" style="margin-top:8px">${m.ok?'✓ '+t('correct'):'✗ '+t('wrong')}　${L({zh:'正解',cn:'正解',en:'Answer',vi:'Đáp án'})}：${annotate(String(it.c||''))}</div>
        ${(!m.ok&&it.a)?`<div class="hint" style="margin-top:6px">${L({zh:'你上次寫的是',cn:'你上次写的是',en:'Last time you wrote',vi:'Lần trước bạn viết'})}：${esc(it.a)}</div>`:''}
        <button class="btn btn-primary" style="margin-top:12px" data-act="mistNext">${m.idx+1>=m.list.length?L({zh:'看結果',cn:'看结果',en:'Finish',vi:'Xem kết quả'}):L({zh:'下一題',cn:'下一题',en:'Next',vi:'Câu tiếp'})}</button>`
      :`<input class="wb-in" id="mist-in" type="text" autocomplete="off" style="margin-top:10px" placeholder="${esc(L({zh:'寫出正確答案',cn:'写出正确答案',en:'Type the correct answer',vi:'Nhập đáp án đúng'}))}">
        <button class="btn btn-primary" style="margin-top:12px" data-act="mistCheck">${L({zh:'對答案',cn:'对答案',en:'Check',vi:'Kiểm tra'})}</button>`}`;
  }
  $('#screen').innerHTML=`<button class="btn btn-sm btn-ghost" data-act="mistExit">${t('back')}</button>
    <div class="card" style="margin-top:12px">${prog}${body}</div>`;
  const inp=document.getElementById('mist-in');if(inp)setTimeout(()=>inp.focus(),50);
}

/* ============ 練習 ============ */
function orderInner(q){
  const sh=SHUF[q.id]||(SHUF[q.id]=shuffle((q.options||[]).slice(),q.id));
  const chosen=responses[q.id]||[];
  const tray=chosen.length?chosen.map((idx,pos)=>`<span class="seg" data-act="ordel" data-q="${q.id}" data-pos="${pos}">${esc(sh[idx])}</span>`).join(''):`<span class="hint" style="align-self:center">${t('orderHint')}</span>`;
  const bank=sh.map((seg,idx)=>chosen.includes(idx)?`<span class="seg used">${esc(seg)}</span>`:`<span class="seg" data-act="oradd" data-q="${q.id}" data-idx="${idx}">${esc(seg)}</span>`).join('');
  return `<div class="order-tray">${tray}</div><div class="order-bank">${bank}</div>`;
}
/* MATFMT_V744 材料閱讀、短文那些題目的內文，在資料裡是一整塊沒有換行的字，
   印在紙上的原版是分段的（前言、一、…、二、…、三、…，每個下面還有「解決方案：」），
   可是搬到平台上就變成一大坨，很難讀。
   這裡在「顯示的時候」自動分段——原始資料一個字都沒有改，
   老師自己有打換行的內容也不會被動到（有換行就直接照他的）。
   規則只認結構標記：句號後面接「一、二、三…」就換段，「解決方案：」自己一行。 */
const MAT_NUM='一二三四五六七八九十';
function matFmt(txt){
  let s=String(txt||'').replace(/\r/g,'');
  if(/\n/.test(s.trim()))return s;            /* 已經分過段就不要多事 */
  if(s.length<100)return s;
  s=s.replace(new RegExp('([。！？；])\\s*(?=['+MAT_NUM+']+、)','g'),'$1\n\n');
  s=s.replace(new RegExp('^\\s*(?=['+MAT_NUM+']+、)'),'');
  s=s.replace(/([。！？」])\s*(?=(解決方案|解決辦法|建議|做法|答案)[：:])/g,'$1\n');
  return s;
}
function matLineHtml(line){
  const t=String(line||'').trim();
  if(!t)return '';
  const numRe=new RegExp('^(['+MAT_NUM+']+、[^：:]{0,18}[：:])');
  let cls='mp',html=esc(t);
  if(numRe.test(t)){cls='mp mp-n';
    html=esc(t).replace(numRe,function(m){return '<b>'+m+'</b>';});}
  else if(/^(解決方案|解決辦法|建議|做法|答案)[：:]/.test(t)){cls='mp mp-s';
    html=esc(t).replace(/^((解決方案|解決辦法|建議|做法|答案)[：:])/,'<b>$1</b>');}
  return '<div class="'+cls+'">'+html+'</div>';
}
function matHtml(txt){
  const src=matFmt(txt);
  const out=src.split(/\n/).map(matLineHtml).filter(Boolean).join('');
  return out||esc(String(txt||''));
}
function qPromptBreak(s){return String(s||'').replace(/([。！？!?])\s*(?=[A-Za-z\uFF21-\uFF3A\u4e00-\u9fa5]{1,4}[：:])/g,'$1\n');}
function matViN(q){const m=String((q&&(q.prompt||''))+' '+(q&&q.instruction||'')).match(/第\s*(\d+)\s*題?\s*[到至~～\-－]\s*第?\s*(\d+)\s*題/);
  const n=m?(Number(m[2])-Number(m[1])+1):0;return (n>0&&n<100)?('Trả lời '+n+' câu bên dưới.'):'Trả lời các câu bên dưới.';}
function qHtml(q,idx,noInstr){
  if(q.type==='note'){/*MATCARD_V73*/
    const _raw=String(q.instruction||'').trim();
    const _p=_raw.split(/[\u3000]+/);const _k=_p[0]||'';const _ty=_p.slice(1).join(' ');
    const _hd=_raw?`<div class="mat-h">${_k?`<span class="mat-kicker">${esc(_k)}</span>`:''}${_ty?`<span class="mat-type">${esc(_ty)}</span>`:''}</div>`:'';
    const pc=q.image_url?`<div class="q-pic"><a href="${esc(q.image_url)}" target="_blank" rel="noopener"><img src="${esc(q.image_url)}" alt="" loading="lazy"></a><a class="note-zoom" href="${esc(q.image_url)}" target="_blank" rel="noopener">🔍 ${LT({zh:'點圖可放大看原圖',cn:'点图可放大看原图',en:'Tap to view the full image',vi:'Bấm để xem ảnh gốc'})}</a></div>`:'';
    let _body=String(q.prompt||''),_title='';
    const _cut=_body.indexOf('\n\n');
    if(_cut>0&&_cut<=40&&_body.slice(0,_cut).indexOf('\n')<0){_title=_body.slice(0,_cut).trim();_body=_body.slice(_cut+2);}
    /* MATFMT_V744 分段之後再把空格題的下拉塞回去，順序不能顛倒 */
    let _tx=_body?matHtml(_body):'';let _inl=false;
    if(_tx&&INLQ){const _m=INLQ;_tx=_tx.replace(BLANKRE,function(mm,d){const t=_m[Number(d)];if(!t)return mm;_inl=true;return inlineSelHtml(t,Number(d));});}
    const _hint=_inl?LT({zh:'請直接在短文的空格上選答案。',cn:'请直接在短文的空格上选答案。',en:'Choose your answer in each blank.',vi:'Chọn đáp án ngay tại mỗi chỗ trống.'})
      :(q.audio_url?LT({zh:'聽完再回答下面的題目。',cn:'听完再回答下面的题目。',en:'Listen, then answer below.',vi:matViN(q)/* VIN5_V1661 Quinn：「Trả lời 5 câu bên dưới.」 */})
      :LT({zh:'看完再回答下面的題目。',cn:'看完再回答下面的题目。',en:'Read it, then answer below.',vi:'Đọc xong rồi trả lời bên dưới.'}));
    const _both=!!(_tx&&pc);/*MATTAB_V74*/
    const _tabs=_both?`<div class="mat-tabs"><button type="button" class="mtb on" onclick="MATTAB(this,0)">📄 ${esc(LT({zh:'文字',cn:'文字',en:'Text',vi:'Văn bản'}))}</button><button type="button" class="mtb" onclick="MATTAB(this,1)">🖼 ${esc(LT({zh:'圖片',cn:'图片',en:'Image',vi:'Hình'}))}</button></div>`:'';
    const _tt=_title?`<div class="mat-title">${esc(_title)}</div>`:'';/*MATORD_V76 標題屬於「文字」那一頁*/
    const _b1=(_tx||_tt)?`<div class="mat-body mat-txt">${_tt}${_tx?`<div class="note-text">${_tx}</div>`:''}</div>`:'';
    const _b2=pc?`<div class="mat-body mat-img${_both?' hide':''}">${pc}</div>`:'';
    return `<div class="q-card note-card">${_hd}${_tabs}${_b1}${audioHtml(q.audio_url)}${_b2}<div class="mat-hint">${esc(_hint)}</div></div>`;}/*MATORD_V76*/
  let body='',showPrompt=true;
  if(q.type==='choice'&&q.layout==='select'){const _o=q.options||[];/*QSEL_V70*/
    body='<div class="qselwrap"><select class="qsel" id="qsel-'+q.id+'"><option value="">'+esc(LT({zh:'— 請選擇 —',cn:'— 请选择 —',en:'— Choose —',vi:'— Chọn —'}))+'</option>'+
      _o.map((o,i)=>`<option value="${i}">${esc(o)}</option>`).join('')+'</select></div>';}
  else if(q.type==='choice'){const _o=q.options||[];const _m=_o.reduce((a,x)=>Math.max(a,String(x||'').length),0);
    const _c=(_o.length===4)?' c2':'';/*EXAMVIEW_V67 GRID2_V71 ALL2_V74 一律兩格兩格*/
    body='<div class="opts'+_c+'">'+_o.map((o,i)=>`<label class="opt"><input type="radio" name="q-${q.id}" value="${i}"><span>${esc(o)}</span></label>`).join('')+'</div>';}
  else if(q.type==='fill'){
    if(q.input_mode==='write'){body=`<div class="hw-wrap"><canvas id="hw-${q.id}" class="hw-canvas" width="660" height="440"></canvas><div class="hw-tools"><button class="btn btn-sm" type="button" data-act="hwclear" data-q="${q.id}">${th('clear')}</button><span class="hint">${th('hint')}</span></div></div>`;}
    else{const raw=qPromptBreak(q.prompt||'');
      if(/[_＿]{2,}/.test(raw)){showPrompt=false;let k=0;const nb=fillBlankCount(raw);
        const cls='blank-inp '+(nb>1?'blank-multi':'blank-one');
        const filled=esc(raw).replace(/[_＿]{2,}/g,()=>{const id='fill-'+q.id+(k===0?'':'-'+k);k++;return `<input class="${cls}" id="${id}" type="text" autocomplete="off">`;}).replace(/\n/g,'<br>');
        body=`<div class="q-prompt fill-prompt">${filled}</div>`;}
      else body=`<input class="blank-inp" style="width:100%" id="fill-${q.id}" type="text" placeholder="${t('inputAns')}" autocomplete="off">`;}}
  else if(q.type==='order'){body=`<div id="order-${q.id}">${orderInner(q)}</div>`;}
  else if(q.type==='write'){body=`<div class="hw-wrap"><canvas id="hw-${q.id}" class="hw-canvas" width="660" height="440"></canvas><div class="hw-tools"><button class="btn btn-sm" type="button" data-act="hwclear" data-q="${q.id}">${th('clear')}</button><span class="hint">${th('hint')}</span></div></div>`;}
  else if(q.type==='qa'){const raw=qPromptBreak(q.prompt||'');
    if(/[_＿]{2,}/.test(raw)){showPrompt=false; // 對話填答型（A：… B：＿＿。）→ 答案框直接嵌在空格處
      let _k=0;const _nb=(raw.match(/[_＿]{2,}/g)||[]).length;
      const filled=esc(raw).replace(/[_＿]{2,}/g,()=>{const id='qa-'+q.id+(_k===0?'':'-'+_k);_k++;
        const w=_nb>1?'width:min(46%,20em);min-width:150px':'width:min(70%,32em);min-width:240px';
        return `<input class="blank-inp qa-blank" style="display:inline-block;${w};max-width:100%;vertical-align:middle" id="${id}" type="text" autocomplete="off" placeholder="${t('inputAns')}">`;}).replace(/\n/g,'<br>');
      body=`<div class="q-prompt fill-prompt qa-dlg">${filled}</div>`;}
    else body=`<textarea class="qa-inp" id="qa-${q.id}" rows="3" placeholder="${t('inputAns')}"></textarea>`;}
  else if(q.type==='speak'){body=`<div class="rec-wrap"><div class="rec-tools"><button class="btn btn-sm rec-btn" type="button" data-act="recToggle" data-q="${q.id}">🎙️ ${th('recStart')}</button><span class="hint" id="rec-st-${q.id}">${th('recHint')}</span></div><audio id="rec-audio-${q.id}" class="rec-audio hide" controls></audio></div>`;}
  else if(q.type==='opt'){showPrompt=!!(q.prompt&&q.prompt.trim());
    const single=(q.items||[]).length<=1;
    const bank=optBankHtml(q.options);
    const items=(q.items||[]).map((it,i)=>{const txt=`<div class="optitem-q">${optBlank(it.text)}</div>`;const num=single?'':`<span class="optitem-n">${idx+i+1}</span>`;
      if(it.mode==='open')return `<div class="optitem${single?' nonum':''}">${num}<div class="optitem-body">${txt}<textarea class="qa-inp optopen" data-q="${q.id}" data-item="${i}" rows="2" placeholder="${t('inputAns')}"></textarea></div></div>`;
      const chips=(q.options||[]).map((o,oi)=>`<label class="optchip"><input type="checkbox" class="optck" data-q="${q.id}" data-item="${i}" value="${oi}"><span>${String.fromCharCode(97+oi)}</span></label>`).join('');
      return `<div class="optitem${single?' nonum':''}">${num}<div class="optitem-body">${txt}<div class="optchips">${chips}</div></div></div>`;}).join('');
    body=bank+items;}
  else{const rights=shuffle((q.options||[]).map(p=>p.r),q.id+'r');
    body=(q.options||[]).map((p,i)=>`<div class="match-row"><span class="l">${esc(p.l)}</span><select data-q="${q.id}" data-i="${i}"><option value="">${t('sel')}</option>${rights.map(r=>`<option value="${esc(r)}" data-trvi="${esc(r)}">${esc(viOf(r))}</option>`).join('')}</select></div>`).join('');}
  const instr=(q.instruction&&!noInstr)?`<div class="q-instr">${esc(q.instruction)}</div>`:'';
  const pic=q.image_url?`<div class="q-pic"><img src="${esc(q.image_url)}" alt="" loading="lazy"></div>`:'';
  const multiOpt=(q.type==='opt'&&(q.items||[]).length>1)||isOptBank(q);
  return `<div class="q-card${isOptBank(q)?' q-optbank':''}">${instr}<div class="q-head">${multiOpt?'':`<span class="q-num">${idx+1}</span>`}
     <div style="flex:1">${showTypeTag(q)?`<span class="q-type-tag tag accent">${TYPE_LABELS[q.type]}</span>`:''} ${q.audio_url?'<span class="tag gold">🔊</span>':''}
     ${showPrompt?`<div class="q-prompt">${esc(multiOpt?(q.prompt||''):qStripNo(q.prompt))}</div>`:''}</div></div>${audioHtml(q.audio_url)}${pic}${body}</div>`;/* QNUM_V1444 */
}
/* QNUM_V1444 Quinn：「已經有題號了，重複了？」
   卡片左邊本來就會自動印一個題號（.q-num = idx+1），而她在題目文字裡也打了
   「1. 」「2. 」，所以畫面上變成「1. 1. 王先生要不要喝咖啡？」。
   資料不動（她後台打的字原樣留著），只在「卡片已經自己印了題號」的時候，
   把開頭那個 N. 拿掉。限制：N 是 1～99、後面要有 . 、 ) ：這類分隔符號，
   所以「3 個人在教室」這種開頭是數字但沒有分隔符的句子不會被動到。 */
const qStripNo = (txt) => String(txt == null ? '' : txt)
  .replace(/^[\s　]*\(?\d{1,2}[\s　]*[.．、。)）:：]+[\s　]*/, '');
/* STUREV_V1546 老師可以改學生寫的字（課文練習）之後，這裡要跟老師端講同一句話：
   對錯一律照<學生原本寫的>算，改過的那一題另外把原文列出來。
   不然老師看到 ✗、學生看到 ✓，同一題兩個人看到的結果不一樣。 */
function revOrig(qid){
  try{const d=GRADE&&GRADE.doc;if(!d||!d.stu_edited_at)return null;
    const o=d.answers_orig;
    if(!o||!Object.prototype.hasOwnProperty.call(o,qid))return null;
    return {v:o[qid]};}catch(e){return null;}}
function revPlain(v){
  if(v==null)return '';
  if(Array.isArray(v))return v.map(x=>String(x==null?'':x)).join(' / ');
  return String(v);}
function qHtmlGraded(q,idx){
  if(q.type==='note')return qHtml(q,-1);
  const resp=GRADE.answers[q.id];
  const _og=revOrig(q.id);
  const ok=isCorrect(q,_og?_og.v:resp);let body='',ct='';
  if(q.type==='choice'){const _gc=((q.options||[]).length===4)?' c2':'';/*EXAMFIX_V81 批改後也兩格兩格*/
    body='<div class="opts'+_gc+'">'+(q.options||[]).map((o,i)=>{let cls='';if(i===Number(q.answer))cls='is-correct';else if(resp!=null&&i===Number(resp))cls='is-wrong';
      return `<div class="opt ${cls}"><span>${esc(o)}</span><span style="margin-left:auto">${i===Number(q.answer)?'✓':(resp!=null&&i===Number(resp)?'✗':'')}</span></div>`;}).join('')+'</div>';
    /* NOANS_V1547 Quinn：「不是直接給學生看選項的顏色就可以了嗎？
       幹嘛還需要你的一個『正解』？」——對的那一格已經是綠底加 ✓ 了，
       底下再寫一行「正解：⋯」只是把同一件事講第二次。 */
    ct='';}
  else if(q.type==='fill'){if(q.input_mode==='write'){body=resp?`<img class="hw-img" src="${resp}" alt="">`:`<div class="hint">${t('blank')}</div>`;}else{const shown=Array.isArray(resp)?reconFill(q.prompt,resp):resp;body=`<div class="q-prompt">${esc(shown||t('blank'))}</div>`;}ct='';} // 參考答案不給學生看，由老師批改
  else if(q.type==='order'){body='<div class="order-tray">'+((resp||[]).map(s=>`<span class="seg">${esc(s)}</span>`).join('')||`<span class="hint">${t('blank')}</span>`)+'</div>';ct=t('ans')+'：'+esc((q.options||[]).join(' '));}
  else if(q.type==='write'){body=resp?`<img class="hw-img" src="${resp}" alt="">`:`<div class="hint">${t('blank')}</div>`;ct=(q.answer&&q.answer.length)?(t('ans')+'：'+esc(q.answer.join('')))  :'';}
  else if(q.type==='qa'){const rv=(typeof resp==='string')?resp:'';body=rv?`<div class="qa-ans">${esc(rv).replace(/\n/g,'<br>')}</div>`:`<div class="hint">${t('blank')}</div>`;ct=(q.answer&&q.answer.length)?(t('ans')+'：'+esc(q.answer.join('\n'))):'';}
  else if(q.type==='speak'){body=resp?`<audio class="rec-audio" controls src="${esc(resp)}"></audio>`:`<div class="hint">${t('blank')}</div>`;ct='';}
  else if(q.type==='opt'){const ans=Array.isArray(resp)?resp:[];const singleA=(q.items||[]).length<=1;
    body=(q.items||[]).map((it,i)=>{const r=ans[i]||{};const txt=`<div class="optitem-q">${optBlank(it.text)}</div>`;const num=singleA?'':`<span class="optitem-n">${idx+i+1}</span>`;
      const a=it.mode==='open'?(esc(r.t||'')||('<span class="hint">'+t('blank')+'</span>')):((r.s||[]).map(oi=>String.fromCharCode(97+oi)+'. '+esc(stripOptLabel((q.options||[])[oi]||''))).join('；')||('<span class="hint">'+t('blank')+'</span>'));
      return `<div class="optitem${singleA?' nonum':''}">${num}<div class="optitem-body">${txt}<div class="qa-ans">${a}</div></div></div>`;}).join('');ct='';}
  else{body=(q.options||[]).map((p,i)=>{const r=(resp||[])[i]||'';const good=r===p.r;return `<div class="match-row"><span class="l">${esc(p.l)}</span><span class="badge ${good?'badge-ok':'badge-overdue'}"><span data-trvi="${esc(r)}">${esc(viOf(r)||'—')}</span> ${good?'✓':'✗'}</span></div>`;}).join('');ct=t('ans')+'：'+(q.options||[]).map(p=>esc(p.l)+'→'+esc(viOf(p.r))).join('、');}
  /* STUREV_V1546 要老師看的題（問答、填空手寫…），老師改完會在 manual 標 done／wrong。
     本來不管老師標了沒有，學生一律看到「⏳ 等老師批改」——
     回去看以前的作答時，老師明明早就改完了，他還是看到在等。 */
  const _mk=(()=>{try{return ((GRADE&&GRADE.doc&&GRADE.doc.manual)||{})[q.id]||'';}catch(e){return '';}})();
  const fb=(isManualQ(q,resp)&&!_mk)/* AUTOFILL_V1458 答對的填空直接顯示 ✓，不要還掛著「等老師批改」 */
    ? `<div class="q-feedback hw-pending">⏳ ${th('pending')}${ct?` <span class="ans">｜${ct}</span>`:''}</div>`
    : (()=>{const good=_mk?(_mk==='done'):ok;
        /* NOWORDY_V1567 Quinn：「這裡你有紅框，只寫打錯了，跟答對了，好像沒有意義。
           我覺得顏色就已經足夠讓學生瞭解對錯了。不需要這行，顯得廢話太多」。
           選擇題和配對題的作答區本身就是綠底 ✓／紅底 ✗，底下那一行是把同一件事再講一次，
           整行拿掉；這一題如果還有「正解：⋯」要交代，就只留正解那句。
           填空、問答、手寫、朗讀這些題型的作答區沒有顏色，那一行是學生唯一的對錯依據，照舊。 */
        const _selfMk=(q.type==='choice')
          ||['fill','write','qa','speak','opt','order','note'].indexOf(q.type)<0;
        if(_selfMk)return ct?`<div class="q-feedback ${good?'ok':'no'}"><span class="ans">${ct}</span></div>`:'';
        return `<div class="q-feedback ${good?'ok':'no'}">${good?'✓ '+t('correct'):'✗ '+t('wrong')}${ct?` <span class="ans">｜${ct}</span>`:''}</div>`;})();
  const instr=q.instruction?`<div class="q-instr">${esc(q.instruction)}</div>`:'';
  const pic=q.image_url?`<div class="q-pic"><img src="${esc(q.image_url)}" alt="" loading="lazy"></div>`:'';
  const multiOptG=q.type==='opt'&&(q.items||[]).length>1;
  /* QNUMFIX_V1475 Quinn：「爲什麼這邊學生送出去答案會出現這個亂碼」。
     V1444 的註解被寫在樣板字串「裡面」，所以 /* QNUM_V1444 *​/ 這幾個字
     直接變成 HTML 的內容印在每一題下面。不是亂碼，是我的註解漏出去了。
     上面 3259 行那一個寫在字串外面，所以沒事；只有這一個在裡面。 */
  /* STUREV_V1546 老師改過這一題的話，把他原本寫的列在下面；老師寫的建議也一起顯示 */
  const origBox=_og?`<div class="orig-box"><div class="orig-h">${esc(LT({zh:'你原本寫的',cn:'你原本写的',en:'What you wrote',vi:'Bạn đã viết'}))}</div>
      <div class="orig-v">${esc(revPlain(_og.v)||LT({zh:'（沒寫）',cn:'（没写）',en:'(blank)',vi:'(bỏ trống)'}))}</div>
      <div class="orig-n">${esc(LT({zh:'上面那一句是老師改過的',cn:'上面那一句是老师改过的',en:'The one above is your teacher\u2019s correction',vi:'Câu ở trên là bản giáo viên đã sửa'}))}</div></div>`:'';
  const tfb=(()=>{try{const c=((GRADE&&GRADE.doc&&GRADE.doc.feedback)||{})[q.id];
    return c?`<div class="q-explain">💬 ${esc(fbTxt(c))}</div>`:'';}catch(e){return '';}})();
  return `<div class="q-card">${instr}<div class="q-head">${multiOptG?'':`<span class="q-num">${idx+1}</span>`}
    <div style="flex:1">${showTypeTag(q)?`<span class="q-type-tag tag accent">${TYPE_LABELS[q.type]}</span>`:''}<div class="q-prompt">${esc(multiOptG?(q.prompt||''):qStripNo(q.prompt))}</div></div></div>${audioHtml(q.audio_url)}${pic}${body}
    ${origBox}
    ${fb}
    ${tfb}
    ${q.explanation?`<div class="q-explain">💡 ${esc(q.explanation)}</div>`:''}</div>`;
}
// 作業：每個語法收成一個可摺疊的卡（語法說明＋該語法的練習），未指定語法的「綜合練習」放最後
function quizBodyHtml(qs,l){
  const gps=(l&&l.grammar_points)||[];
  const sec=arr=>{/*EXAMFIX_V81 考卷畫面也把下拉做在短文的空格上*/
    const ch=arr.filter(x=>x&&x.type==='choice');
    const bynum={};ch.forEach((q,k)=>{bynum[k+1]=q;});
    const inl={},skip={};
    arr.forEach(q=>{if(!q||q.type!=='note')return;const p=String(q.prompt||'');let m;BLANKRE.lastIndex=0;
      while((m=BLANKRE.exec(p))){const tq=bynum[Number(m[1])];
        if(tq&&tq.layout==='select'){inl[Number(m[1])]=tq;skip[tq.id]=1;}}});
    const hasInl=Object.keys(inl).length>0;
    let i=0;
    return arr.map(q=>{
      if(q.type==='note'){
        if(hasInl){INLQ=inl;const h=qHtml(q,-1);INLQ=null;return h;}
        return qHtml(q,-1);}
      const stx=i++;
      if(skip[q.id])return '';
      return qHtml(q,stx);}).join('');};
  if(!gps.length)return sec(qs);
  let html='';
  gps.forEach((g,gi)=>{
    const gq=qs.filter(q=>q.gp_index===gi);
    let prac='';
    if(gq.length){
      const subs=[...new Set(gq.map(q=>(q.gp_sub||'').trim()).filter(Boolean))].sort();
      if(subs.length){
        subs.forEach(s=>{prac+=`<div class="quiz-sub-head">${esc(s)}</div>`+sec(gq.filter(q=>(q.gp_sub||'').trim()===s));});
        const noSub=gq.filter(q=>!(q.gp_sub||'').trim());if(noSub.length)prac+=sec(noSub);
      }else prac=sec(gq);
    }
    html+=`<details class="disc gp-fold quiz-fold" open><summary><span class="gp-tag">${t('grammar')} ${gi+1}</span>${g.title?'<span class="gp-fold-title">'+esc(g.title)+'</span>':''}</summary><div class="gp-fold-body">${gpBlocksHtml(g)}${prac}</div></details>`;
  });
  const untag=qs.filter(q=>q.gp_index==null||!gps[q.gp_index]);
  if(untag.length)html+=`<div class="lesson-block"><div class="lesson-label">${t('practice')}（綜合練習）</div>${sec(untag)}</div>`;
  return html;
}
function renderPractice(){
  clearInterval(AUTOSAVE);AUTOSAVE=null;
  const set=S.practiceSet,qs=set.questions,l=set.lesson;
  let head=`<button class="btn btn-sm btn-ghost" data-act="back">${t('back')}</button>
    ${S.preview?('<div class="preview-bar'+(S.tryMode?' try-bar':'')+'" style="margin-top:10px">'
      +(S.tryMode?'🎒 試做模式：真的做做看，按「對答案」會當場算分並顯示正解。什麼都不會存檔。'
                 :'👁 預覽模式：這就是學生「作業」看到的畫面（作答不會儲存）')+'</div>'):''}
    <div class="section-head" style="margin-top:12px"><h2>${set.title}</h2></div>`;
  let textCard='';
  if(l&&lessonHasContent(l)&&!S.member){/* OCREG_V1258 線上課會員不用再印一次課文卡 */
    const hasGps=l.grammar_points&&l.grammar_points.length;
    // 作答時語法說明已收進下方各語法的摺疊卡，這裡不重複；批改後（檢視）才於上方完整列出語法
    const topG=(hasGps&&!S.graded)?'':(hasGps?grammarHtml(l.grammar_points):(l.key_points?`<div class="lesson-label" style="margin-top:14px">${t('keys')}</div><div class="prose">${esc(l.key_points)}</div>`:''));
    /* EMPTYCARD_V1547 Quinn：「學生這邊好醜」——標題下面浮著一個空白的框。
       這張課文卡只看 lessonHasContent()，而那個函式連「這一課有題目」都算有內容，
       所以一課只有題目、沒有課文沒有生詞的時候，就印出一個完全空的 .card。
       改成：真的有東西（文字或圖片音檔）才印。 */
    const _inner=`${dialoguesHtml(l)}${topG}${examplesHtml(l.examples)}`;
    const _vis=_inner.replace(/<[^>]*>/g,'').replace(/&nbsp;/g,' ').trim();
    const _media=/<(img|audio|video|iframe)\b/i.test(_inner);
    textCard=(_vis||_media)?`<div class="card">${_inner}</div>`:'';
  }
  let practice='';
  if(!qs.length)practice=emptyHtml('📝',t('noLessonQ'),t('noLessonQSub'));
  else if(S.graded){const g=GRADE,pct=g.total?Math.round(g.score/g.total*100):0;
    practice=`<div class="score-banner ${pct>=80?'win':''}"><div class="big">${g.score}/${g.total}</div>
      <div><div style="font-weight:600;font-size:16px">${pct>=80?t('great'):t('done')}</div><div style="color:var(--muted);font-size:14px">${pct}% ${t('acc')}</div></div></div>${g.hasWrite?`<div class="notice" style="margin-bottom:14px">⏳ ${qs.filter(q=>isManualQ(q,(g.answers||{})[q.id])).length} ${th('pendingNote')}</div>`:''}`+/* AUTOFILL_V1458 */
      (()=>{let n=0;return qs.map(q=>{if(q.type==='note')return qHtmlGraded(q,-1);const st=n;n+=(q.type==='opt'&&(q.items||[]).length>1)?(q.items||[]).length:1;return qHtmlGraded(q,st);}).join('');})()+
      transcriptHtml(l)+/*TRANSCRIPT_V75*/
      /* STUREV_V1546 看以前的作答＝純看，不給「再做一次」（會把紀錄洗掉）*/
      (S.ansReview
        ? ((GRADE&&GRADE.doc&&GRADE.doc.comment)?`<div class="notice" style="margin:14px 0">💬 ${esc(GRADE.doc.comment)}</div>`:'')
          +`<div style="display:flex;gap:10px;margin-top:6px"><button class="btn btn-primary" data-act="back">← ${esc(LT({zh:'回成績',cn:'回成绩',en:'Back to scores',vi:'Về bảng điểm'}))}</button></div>`
        : `<div style="display:flex;gap:10px;margin-top:6px"><button class="btn" data-act="retry">${t('retry')}</button><button class="btn btn-primary" data-act="back">${t('finishBack')}</button></div>`);
  }else{practice=`<div class="section-head" style="margin-top:24px"><h2 style="font-size:19px">${t('practice')}</h2><span class="sub">${qs.filter(q=>q.type!=='note').length} ${t('q')}</span></div>`+
      quizBodyHtml(qs,l)+
      (S.tryMode
        ? `<div style="display:flex;gap:10px;margin-top:6px"><button class="btn btn-accent" style="flex:1 1 0;padding:13px;font-size:15px" data-act="submit">✅ ${LT({zh:'對答案（不會存檔）',cn:'对答案（不会存档）',en:'Check answers (not saved)',vi:'Kiểm tra đáp án (không lưu)'})}</button></div>`
          +`<div class="hint" style="text-align:center;margin-top:8px">學生看到的是「${esc(t('submit'))}」，按下去會送給你批改；試做模式只會當場算分。</div>`
        : (S.preview?'':`<div style="display:flex;gap:10px;margin-top:6px">${set.mode==='lesson'?`<button class="btn" style="flex:1 1 0;padding:13px" data-act="saveDraft">💾 ${t('saveDraft')}</button>`:''}<button class="btn btn-accent" style="flex:2 1 0;padding:13px;font-size:15px" data-act="submit">${t('submit')}</button></div>${set.mode==='lesson'?`<div class="hint" style="text-align:center;margin-top:8px">${S.member?LT({zh:'按「交卷，看分數」會馬上算分、顯示正解。',cn:'按「交卷，看分数」会马上算分、显示正解。',en:'Press Submit to see your score and the answers right away.',vi:'Bấm Nộp bài để xem điểm và đáp án ngay.'}):t('draftHint')}</div>`:''}`));}
  /* STUREV_V1546 「看作答」是回來看自己寫了什麼，不是重新上課——
     前面再放一整份課文和生詞，他要捲很久才看得到第一題。 */
  $('#screen').innerHTML=head+(S.ansReview?'':textCard)+practice;
  convScreen();
  if(S.lang==='vi'){const _vm=[];qs.forEach(q=>{if(q.type==='match')(q.options||[]).forEach(p=>_vm.push(p.r));});hydrateVi(_vm);}
  if(!S.graded){setupCanvases();if(set.mode==='lesson'){const prev=S.results.find(x=>x.lesson_id===set.lessonId);if(prev&&prev.answers)fillSaved(qs,prev.answers);
    if(!S.preview&&!(prev&&prev.status==='done'))AUTOSAVE=setInterval(()=>{H.saveDraft(true);},25000);}}
}
function gradeAll(qs){let score=0;const answers={};let hasWrite=false;
  qs.forEach(q=>{if(q.type==='note')return;const resp=readResp(q);answers[q.id]=resp;
    if(isManualQ(q,resp))hasWrite=true;else if(isCorrect(q,resp))score++;});/* AUTOFILL_V1458 */
  return{score,total:qs.filter(q=>q.type!=='note').length,answers,hasWrite};}
// 把之前儲存（草稿或已送出）的答案填回作答畫面，方便接著做
function fillSaved(qs,saved){if(!saved)return;qs.forEach(q=>{const v=saved[q.id];if(v==null)return;
  if(q.type==='choice'){const sel=document.getElementById('qsel-'+q.id);/*QSEL_V70*/
    if(sel){sel.value=String(v);}else{const r=document.querySelector('input[name="q-'+q.id+'"][value="'+v+'"]');if(r)r.checked=true;}}
  else if(q.type==='fill'){if(q.input_mode==='write')return;if(Array.isArray(v)){v.forEach((val,k)=>{const el=document.getElementById('fill-'+q.id+(k===0?'':'-'+k));if(el&&typeof val!=='object')el.value=val;});}else if(typeof v!=='object'){const el=document.getElementById('fill-'+q.id);if(el)el.value=v;}}
  else if(q.type==='qa'){if(typeof v!=='string'||v==='[object Object]')return;
    const parts=v.split('\n');let k=0,any=false;
    for(;;){const el=document.getElementById('qa-'+q.id+(k===0?'':'-'+k));if(!el)break;any=true;
      el.value=(parts.length>1?(parts[k]||''):(k===0?v:''));k++;}
    if(!any){const el=document.getElementById('qa-'+q.id);if(el)el.value=v;}}
  else if(q.type==='opt'){if(Array.isArray(v))v.forEach((a,i)=>{if(!a||typeof a!=='object')return;if(Array.isArray(a.s))a.s.forEach(oi=>{const ck=document.querySelector('input.optck[data-q="'+q.id+'"][data-item="'+i+'"][value="'+oi+'"]');if(ck)ck.checked=true;});if(a.t!=null){const ta=document.querySelector('textarea.optopen[data-q="'+q.id+'"][data-item="'+i+'"]');if(ta)ta.value=a.t;}});}
  else if(q.type==='match'){(v||[]).forEach((val,i)=>{const sel=document.querySelector('select[data-q="'+q.id+'"][data-i="'+i+'"]');if(sel)sel.value=val;});}
  else if(q.type==='order'){const sh=SHUF[q.id]||(SHUF[q.id]=shuffle((q.options||[]).slice(),q.id));const idxs=(v||[]).map(x=>sh.indexOf(x)).filter(i=>i>=0);responses[q.id]=idxs;const el=document.getElementById('order-'+q.id);if(el){el.innerHTML=orderInner(q);convEl(el);}}
});}

/* ============ handlers ============ */
const H={};
/* LEAVEREQ_V1204 學生自己送「我要請假／改時間」。
   送出去只是一則請求：不會動到課表，也不會自動算請假。
   老師在後台按「答應」或「不行」，學生這邊才看得到結果。 */
function lvT(){const L=S.lang||'zh';
  return ({
   zh:{btn:'🙋 我要請假／改時間',h:'請假／改時間',back:'返回',which:'哪一堂',other:'其他（自己填日期）',
     date:'日期',want:'我想',leave:'請假',move:'改到別的時間',wdate:'想改到哪一天',wtime:'想改到幾點',
     why:'原因（選填）',whyp:'寫一句就好，例如那天有事',send:'送出',
     sent:'已經送出去了，等老師回覆',need:'請先選日期',
     mine:'我送出的請求',wait:'等老師回覆',ok:'老師答應了',no:'老師說不行',
     tip:'送出之後老師會看到。課表要等老師改過才會變，請不要自己當成請好了。'},
   cn:{btn:'🙋 我要请假／改时间',h:'请假／改时间',back:'返回',which:'哪一堂',other:'其他（自己填日期）',
     date:'日期',want:'我想',leave:'请假',move:'改到别的时间',wdate:'想改到哪一天',wtime:'想改到几点',
     why:'原因（选填）',whyp:'写一句就好，例如那天有事',send:'送出',
     sent:'已经送出去了，等老师回复',need:'请先选日期',
     mine:'我送出的请求',wait:'等老师回复',ok:'老师答应了',no:'老师说不行',
     tip:'送出之后老师会看到。课表要等老师改过才会变，请不要自己当成请好了。'},
   en:{btn:'🙋 Ask for leave / change time',h:'Leave / change time',back:'Back',which:'Which class',other:'Other (pick a date)',
     date:'Date',want:'I want to',leave:'Take leave',move:'Move to another time',wdate:'Move to which day',wtime:'Move to what time',
     why:'Reason (optional)',whyp:'One line is enough',send:'Send',
     sent:'Sent. Waiting for your teacher.',need:'Please pick a date',
     mine:'My requests',wait:'Waiting for teacher',ok:'Teacher said yes',no:'Teacher said no',
     tip:'Your teacher will see this. The schedule only changes after she updates it, so please do not assume it is approved.'},
   vi:{btn:'🙋 Xin nghỉ / đổi giờ',h:'Xin nghỉ / đổi giờ',back:'Quay lại',which:'Buổi nào',other:'Khác (tự chọn ngày)',
     date:'Ngày',want:'Em muốn',leave:'Xin nghỉ',move:'Đổi sang giờ khác',wdate:'Đổi sang ngày nào',wtime:'Đổi sang mấy giờ',
     why:'Lý do (không bắt buộc)',whyp:'Viết một câu là được',send:'Gửi',
     sent:'Đã gửi, chờ giáo viên trả lời',need:'Hãy chọn ngày',
     mine:'Yêu cầu em đã gửi',wait:'Chờ giáo viên trả lời',ok:'Giáo viên đồng ý',no:'Giáo viên không đồng ý',
     tip:'Giáo viên sẽ nhìn thấy. Lịch học chỉ thay đổi sau khi giáo viên sửa, em đừng tự coi là đã được nghỉ.'}})[L]||null;}
function lvTT(){return lvT()||{btn:'🙋 我要請假／改時間',h:'請假／改時間',back:'返回',which:'哪一堂',
  other:'其他（自己填日期）',date:'日期',want:'我想',leave:'請假',move:'改到別的時間',
  wdate:'想改到哪一天',wtime:'想改到幾點',why:'原因（選填）',whyp:'寫一句就好',send:'送出',
  sent:'已經送出去了，等老師回覆',need:'請先選日期',mine:'我送出的請求',wait:'等老師回覆',
  ok:'老師答應了',no:'老師說不行',tip:'送出之後老師會看到。'};}
function lvUps(){/* 未來還沒上的課，給學生挑 */
  const t0=new Date();t0.setHours(0,0,0,0);
  const ymd=d=>d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0');
  const today=ymd(t0);
  const rec=new Set((Array.isArray(S.me&&S.me.class_log)?S.me.class_log:[]).map(e=>e&&e.date).filter(Boolean));
  const out=[],seen=new Set();
  try{myGroups().forEach(g=>{const pl=classMetaOf(g).planned;
    if(Array.isArray(pl))pl.forEach(p=>{if(!p||!p.date||p.date<today||rec.has(p.date))return;
      const k=p.date+'|'+(p.start||'');if(seen.has(k))return;seen.add(k);
      out.push({date:p.date,start:p.start||'',end:p.end||''});});});}catch(e){}
  try{((S.me&&Array.isArray(S.me.planned))?S.me.planned:[]).forEach(p=>{
    if(!p||!p.date||p.date<today||rec.has(p.date))return;
    const k=p.date+'|'+(p.start||'');if(seen.has(k))return;seen.add(k);
    out.push({date:p.date,start:p.start||'',end:p.end||''});});}catch(e){}
  out.sort((a,b)=>a.date.localeCompare(b.date)||String(a.start).localeCompare(String(b.start)));
  return out.slice(0,10);}
function lvMine(){const u=(S.me&&S.me.uid)||'';
  return (S.leavereqs||[]).filter(x=>x&&(!u||x.uid===u))
    .slice().sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||''))).slice(0,5);}
function lvPill(s){const T=lvTT();
  return s==='ok'?'<span class="badge badge-ok">'+esc(T.ok)+'</span>'
    :(s==='no'?'<span class="badge lv-no">'+esc(T.no)+'</span>'
    :'<span class="badge badge-soon">'+esc(T.wait)+'</span>');}
function lvLine(r){const T=lvTT();
  const md=(d)=>esc(String(d||'').slice(5).replace('-','/'));
  return md(r.date)+(r.want==='move'
    ?('　→　'+md(r.want_date)+(r.want_time?('　'+esc(r.want_time)):''))
    :('　'+esc(T.leave)));}
function lvMineHtml(){
  const T=lvTT(),rows=lvMine();
  if(!rows.length)return '';
  return '<div class="lv-mine"><div class="ann-h" style="margin-bottom:6px">'+esc(T.mine)+'</div>'
    +rows.map(r=>'<div class="lv-m"><span class="lv-md">'+lvLine(r)+'</span>'+lvPill(r.status)
      +(r.reply?('<span class="lv-rp">'+esc(r.reply)+'</span>'):'')+'</div>').join('')
    +'</div>';}
function lvBtnHtml(){
  if(S.preview)return '';
  return '<div class="lv-bar"><button class="btn btn-sm" data-act="lvNew">'+esc(lvTT().btn)+'</button></div>'
    +lvMineHtml();}
H.lvNew=()=>{
  const T=lvTT(),ups=lvUps();
  const opt=ups.map(u=>'<option value="'+esc(u.date+'|'+u.start+'|'+u.end)+'">'
    +esc(u.date+(u.start?('　'+u.start+(u.end?('–'+u.end):'')):''))+'</option>').join('');
  $('#screen').innerHTML='<button class="btn btn-sm btn-ghost" data-act="section" data-id="home">← '+esc(T.back)+'</button>'
   +'<div class="card" style="margin-top:12px;max-width:560px">'
   +'<h3 style="margin:0 0 12px">🙋 '+esc(T.h)+'</h3>'
   +(ups.length?('<div class="field"><label>'+esc(T.which)+'</label>'
     +'<select id="lv-pick" onchange="LVPICK()">'+opt+'<option value="">'+esc(T.other)+'</option></select></div>'):'')
   +'<div class="field" id="lv-dw"'+(ups.length?' style="display:none"':'')+'><label>'+esc(T.date)+'</label>'
   +'<input id="lv-date" type="date" min="2000-01-01" max="2100-12-31"></div>'
   +'<div class="field"><label>'+esc(T.want)+'</label>'
   +'<select id="lv-want" onchange="LVWANT()">'
   +'<option value="leave">'+esc(T.leave)+'</option>'
   +'<option value="move">'+esc(T.move)+'</option></select></div>'
   +'<div id="lv-mv" style="display:none">'
   +'<div class="field"><label>'+esc(T.wdate)+'</label>'
   +'<input id="lv-wdate" type="date" min="2000-01-01" max="2100-12-31"></div>'
   +'<div class="field"><label>'+esc(T.wtime)+'</label>'
   +'<input id="lv-wtime" type="text" placeholder="19:00"></div></div>'
   +'<div class="field"><label>'+esc(T.why)+'</label>'
   +'<textarea id="lv-why" rows="3" placeholder="'+esc(T.whyp)+'"></textarea></div>'
   +'<div class="hint" style="margin-bottom:12px">'+esc(T.tip)+'</div>'
   +'<button class="btn btn-primary" data-act="lvSend">'+esc(T.send)+'</button>'
   +'</div>'+lvMineHtml();
  try{convScreen();}catch(e){}};
window.LVPICK=function(){const p=document.getElementById('lv-pick'),d=document.getElementById('lv-dw');
  if(d)d.style.display=(p&&p.value)?'none':'';};
window.LVWANT=function(){const w=document.getElementById('lv-want'),m=document.getElementById('lv-mv');
  if(m)m.style.display=(w&&w.value==='move')?'':'none';};
H.lvSend=async(_,btn)=>{
  const T=lvTT();
  if(S.preview)return toast(LT({zh:'試做：正式使用時，這裡會送去給老師（現在不會存）',cn:'试做：正式使用时，这里会送去给老师（现在不会存）',en:'Demo mode: in real use this is sent to your teacher (nothing is saved now)',vi:'Chế độ thử: khi dùng thật, phần này sẽ gửi cho giáo viên (bây giờ chưa lưu)'}));
  const g=k=>{const e=document.getElementById('lv-'+k);return e?String(e.value||'').trim():'';};
  const pick=g('pick');
  let date='',start='',end='';
  if(pick){const a=pick.split('|');date=a[0]||'';start=a[1]||'';end=a[2]||'';}
  else date=g('date');
  if(!date)return toast(T.need);
  const want=g('want')||'leave';
  if(btn)btn.disabled=true;
  try{
    const u=(S.me&&S.me.uid)||'';
    await DB.insert('results',{kind:'leavereq',uid:u,
      student_id:(S.me&&S.me.id)||'',student_name:(S.me&&S.me.name)||'',
      date:date,start:start,end:end,want:want,
      want_date:(want==='move'?g('wdate'):''),want_time:(want==='move'?g('wtime'):''),
      reason:g('why'),status:'new',reply:'',created_at:new Date().toISOString()});
    const rAll=u?await DB.listWhere('results','uid',u)
      :(await DB.list('results')).filter(x=>x.student_id===S.me.id);
    splitResults(rAll);
    toast(T.sent);S.section='home';renderSection();
  }catch(e){toast(LT({zh:'送出失敗：',cn:'送出失败：',en:'Submit failed: ',vi:'Gửi không thành công: '})+((e&&e.message)||e));if(btn)btn.disabled=false;}};
function syncStickTop(){try{const tb=document.querySelector('.topbar');const h=tb?Math.round(tb.getBoundingClientRect().height):0;const hh=h||70;document.documentElement.style.setProperty('--tb-h',hh+'px');document.documentElement.style.setProperty('--stick-top',(hh+8)+'px');}catch(e){}}
window.addEventListener('resize',syncStickTop);
try{const _tb=document.querySelector('.topbar');if(_tb&&window.ResizeObserver)new ResizeObserver(syncStickTop).observe(_tb);}catch(e){}
setTimeout(syncStickTop,300);setTimeout(syncStickTop,1500);
H.secTab=function(id,b){const parts=String(id).split('::');const k=parts[parts.length-1];const key=parts.slice(0,-1).join('::');
  const wrap=b&&b.closest('.ls-sec-b');if(!wrap)return;
  wrap.querySelectorAll('.lsec-tabs .lsec-tab').forEach(x=>x.classList.toggle('on',x.getAttribute('data-id')===id));
  wrap.querySelectorAll('.lsec-pane').forEach(x=>x.classList.toggle('hide',x.getAttribute('data-k')!==k));
  S.secTab=S.secTab||{};S.secTab[key]=k;try{localStorage.setItem('hyc_sectab',JSON.stringify(S.secTab));}catch(e){}
  try{syncStickTop();}catch(e){}};
try{const _st=JSON.parse(localStorage.getItem('hyc_sectab')||'{}');if(_st&&typeof _st==='object')S.secTab=_st;}catch(e){}
/* ===== 自動抓新資料：不用一直按 F5 ===== */
var SYNC={busy:false,last:0,typed:0,timer:null};
function syncFp(){try{
  const p=[];
  (S.lessons||[]).forEach(l=>p.push(l.id,String(l.updated_at||l.created_at||''),String((l.dialogues||[]).length)));
  (S.questions||[]).forEach(q=>p.push(q.id));
  (S.announcements||[]).forEach(a=>p.push(a.id,String(a.created_at||'')));
  ['results','discussions','gpracs','sentences','shadows','hwvs'].forEach(k=>(S[k]||[]).forEach(r=>
    p.push(r.id,String(r.status||''),String(r.reviewed_at||''),String(r.updated_at||''),String(Object.keys(r.feedback||{}).length))));
  return p.join('|');}catch(e){return '';}}
/* NOJUMP_V1449 這支就是「現在可不可以自動重畫」的判斷，syncNow 的自動那一支會先問它。

   NOJUMP_V1447 學生回報（越南文）：「我只是切到別的分頁去翻譯題目，回來的時候
   畫面就跳出去了。做過的答案沒有不見，但不要跳會更好。」
   原因：切回分頁時如果離上次同步超過 3 分鐘就會自動同步，資料有變就整頁重畫，
   人就被拉回課程頁最上面。下面本來就有四道保護，但漏掉「課文／語法練習那一頁」——
   那一頁不會設 S.practiceSet，而且切出去的時候輸入框早就失焦、12 秒也過了，
   四道全部放行。補兩道：①畫面上只要有題目卡就不要重畫 ②有打了還沒送出的字更不能重畫。
   擋下來不代表看不到新東西——右下角那顆「有新內容，點這裡更新」照樣會出現，
   學生自己決定什麼時候更新。 */
function syncCanRender(){
  const a=document.activeElement;
  if(a&&/^(INPUT|TEXTAREA|SELECT)$/.test(a.tagName||''))return false;   // 正在打字不動它
  if(Date.now()-SYNC.typed<12000)return false;                          // 剛打完字先等一下
  const slq=document.getElementById('slq');
  if(slq&&slq.style.display!=='none')return false;                      // 正在比賽不動
  if(S.practiceSet)return false;                                        // 正在做作業不動
  const sc=document.getElementById('screen');
  if(sc){
    if(sc.querySelector('.q-card,.sent-card,.qa-inp'))return false;     // 正在看／寫題目不動
    const fs=sc.querySelectorAll('textarea,input[type="text"]');
    for(let i=0;i<fs.length;i++){ if(String(fs[i].value||'').trim())return false; } // 有還沒送出的字
  }
  return true;}
function syncPill(on){let el=document.getElementById('sync-pill');
  if(!on){if(el)el.remove();return;}
  if(el)return;
  el=document.createElement('button');el.id='sync-pill';el.type='button';
  el.textContent='🔄 '+LT({zh:'有新內容，點這裡更新',cn:'有新内容，点这里更新',en:'New content — tap to refresh',vi:'Có nội dung mới — bấm để cập nhật'});
  el.onclick=function(){syncPill(false);try{renderSection();}catch(e){location.reload();}};
  document.body.appendChild(el);}
async function syncNow(manual){
  if(SYNC.busy||!S.me||S.preview)return;
  SYNC.busy=true;const b=document.getElementById('btn-sync');if(b)b.classList.add('spin');
  try{
    const before=syncFp();
    await loadMine();await loadProgress();
    const changed=(syncFp()!==before);
    SYNC.last=Date.now();
    if(manual){syncPill(false);renderSection();toast(changed?LT({zh:'已更新',cn:'已更新',en:'Updated',vi:'Đã cập nhật'}):LT({zh:'已經是最新的',cn:'已经是最新的',en:'Already up to date',vi:'Đã là mới nhất'}));}
    /* NOJUMP_V1449 最後定案：「畫面上沒有題目、也沒有打到一半的字」的時候才自動更新。
       V1448 曾經改成一律不重畫，但那樣連在首頁也要自己按一下才看得到新作業，
       對學生太被動。現在回到有條件的做法，條件寫在 syncCanRender()：
       有題目卡、有還沒送出的字、游標在輸入框裡、剛打完字、比賽中、做作業中 —— 都不重畫，
       只亮出「有新內容，點這裡更新」；其餘情況（純瀏覽的列表頁）照樣自動更新。 */
    else if(changed){ if(syncCanRender()){renderSection();} else {syncPill(true);} }
  }catch(e){if(manual)toast(LT({zh:'更新失敗，請檢查網路',cn:'更新失败，请检查网络',en:'Refresh failed',vi:'Cập nhật thất bại'}));}
  finally{SYNC.busy=false;const b2=document.getElementById('btn-sync');if(b2)b2.classList.remove('spin');}}
H.syncNow=()=>syncNow(true);
document.addEventListener('input',()=>{SYNC.typed=Date.now();},true);
document.addEventListener('visibilitychange',()=>{if(!document.hidden){
  if(Date.now()-SYNC.last>SYNC_GAP)syncNow(false);
  if(navigator.serviceWorker&&navigator.serviceWorker.getRegistration)navigator.serviceWorker.getRegistration().then(r=>{try{r&&r.update();}catch(e){}}).catch(()=>{});}});
window.addEventListener('focus',()=>{if(Date.now()-SYNC.last>SYNC_GAP)syncNow(false);});
/* READCUT_V814 本來每 90 秒自動同步一次，分頁開著就一直重讀整個資料庫，
   帳單幾乎都是這樣來的。改成不定時輪詢——切回這個分頁的時候才同步，
   而且至少要隔 SYNC_GAP。學生想立刻更新，右上角還有手動的 🔄。 */
const SYNC_GAP=180000;
function syncStart(){if(SYNC.timer){clearInterval(SYNC.timer);SYNC.timer=null;}}
H.vexTog=function(id,b){const el=document.getElementById(id);if(!el)return;const on=el.classList.toggle('hide');if(b)b.classList.toggle('on',!on);};
H.discRefTog=function(id){S.discRef=S.discRef||{};const cur=(S.discRef[id]===false)?false:true;S.discRef[id]=!cur;
  const aside=document.querySelector('.disc-ref[data-ref="'+(window.CSS&&CSS.escape?CSS.escape(id):id)+'"]');
  if(aside){const sp=aside.closest('.disc-split');aside.classList.toggle('off',!S.discRef[id]);if(sp)sp.classList.toggle('noref',!S.discRef[id]);
    const body=sp&&sp.querySelector('.disc-body');
    if(body){let b=body.querySelector('.disc-ref-open');
      if(!S.discRef[id]){if(!b){b=document.createElement('button');b.type='button';b.className='disc-ref-open';b.setAttribute('data-act','discRefTog');b.setAttribute('data-id',id);b.textContent='\u{1F4D6} '+t('refShow');body.insertBefore(b,body.firstChild);}}
      else if(b)b.remove();}}
  try{localStorage.setItem('hyc_discref',JSON.stringify(S.discRef));}catch(e){}
};
try{const _dr=JSON.parse(localStorage.getItem('hyc_discref')||'{}');if(_dr&&typeof _dr==='object')S.discRef=_dr;}catch(e){}
/* ----- 發音課 (student) ----- */
function renderPron(){
  const ps=(S.prons||[]).filter(p=>S.preview||assignedToMe(p)).sort((a,b)=>((a.order_index||0)-(b.order_index||0)));
  if(!ps.length){$('#screen').innerHTML=emptyHtml('🔤',t('pronEmpty'),t('pronEmptySub'));return;}
  const sc=S.pronScript||(S.lang==='vi'?'py':'zh');
  const toggle=`<div class="pron-toggle"><button class="pron-sw${sc==='zh'?' on':''}" data-act="pronScript" data-id="zh">${t('pronZhuyin')}</button><button class="pron-sw${sc==='py'?' on':''}" data-act="pronScript" data-id="py">${t('pronPinyin')}</button></div>`;
  $('#screen').innerHTML=ps.map(p=>{
    const groups=(p.pron_groups||[]).map(g=>{
      const cards=(g.items||[]).map(it=>{
        const prim=sc==='zh'?(it.zh||it.py||''):(it.py||it.zh||'');
        const sec=sc==='zh'?(it.py||''):(it.zh||'');
        const hasA=!!it.audio;
        return `<div class="pron-card${hasA?' has-a':''}"${hasA?` data-act="pronPlay" data-u="${esc(it.audio)}"`:''}>
          <div class="pron-sym">${esc(prim)}</div>
          ${sec?`<div class="pron-sym2">${esc(sec)}</div>`:''}
          ${hasA?'<div class="pron-play">🔊</div>':''}
          ${it.tip?`<div class="pron-tip">${esc(it.tip)}</div>`:''}
          ${it.ex?`<div class="pron-ex">${esc(it.ex)}</div>`:''}
        </div>`;
      }).join('');
      return `<div class="pron-group">${g.label?`<div class="pron-glabel">${esc(g.label)}</div>`:''}<div class="pron-grid">${cards}</div></div>`;
    }).join('');
    return `<div class="card pron-lesson"><div class="row-between"><h3>🔤 ${esc(p.title||'發音')}</h3>${toggle}</div><div class="hint" style="margin:2px 0 10px">${t('pronPlayHint')}</div>${groups}</div>`;
  }).join('');
  if(typeof convScreen==='function')convScreen();
}
H.pronScript=(id)=>{S.pronScript=id;renderSection();};
H.pronPlay=(_,b)=>{const u=b&&b.dataset.u;if(u){try{new Audio(u).play();}catch(e){}}};
H.contentBook=(id)=>{S.contentBook=id;renderSection();};
H.annotOpen=(lid)=>openAnnotator(lid);
H.annotClose=(lid)=>closeAnnotator(lid);
H.annotTool=(id,b)=>{if(ANNOT)ANNOT.tool=id;document.querySelectorAll('.annot-tool').forEach(x=>x.classList.toggle('on',x===b));};
H.annotColor=(id,b)=>{if(!ANNOT)return;ANNOT.color=id;if(ANNOT.tool==='erase'){ANNOT.tool='pen';document.querySelectorAll('.annot-tool').forEach(x=>x.classList.toggle('on',x.dataset.id==='pen'));}document.querySelectorAll('.annot-color').forEach(x=>x.classList.toggle('on',x===b));};
/* ----- 聽辨小考 ----- */
let PQUIZ=null;
function renderPronQuiz(){const q=PQUIZ.items[PQUIZ.idx];if(!q._opts)q._opts=shuffle((q.opts||[]).slice(),Math.random()+'');
  $('#screen').innerHTML=`<button class="btn btn-sm btn-ghost" data-act="pronQuizBack">← ${t('pqBack')}</button>
   <div class="card" style="text-align:center;max-width:480px;margin:14px auto">
     <div class="muted" style="margin-bottom:8px">🎧 ${t('pronQuiz')}　${PQUIZ.idx+1} / ${PQUIZ.items.length}</div>
     <button class="btn btn-primary" data-act="pronQuizPlay" style="font-size:17px;padding:12px 26px">${t('pqPlay')}</button>
     <div class="quiz-opts" style="margin-top:16px">${q._opts.map(o=>`<button class="btn quiz-opt${PQUIZ.picked!=null?(o===q.ans?' is-ok':(o===PQUIZ.picked?' is-no':'')):''}" data-act="pronQuizPick" data-id="${esc(o)}" ${PQUIZ.picked!=null?'disabled':''}>${esc(o)}</button>`).join('')}</div>
     ${PQUIZ.picked!=null?`<div class="q-feedback ${PQUIZ.picked===q.ans?'ok':'no'}" style="margin-top:12px">${PQUIZ.picked===q.ans?'✓ '+t('pqRight'):'✗ '+t('pqWrong')+'：'+esc(q.ans)}</div><button class="btn btn-primary" style="margin-top:12px" data-act="pronQuizNext">${PQUIZ.idx+1>=PQUIZ.items.length?t('pqResult'):t('pqNext')}</button>`:''}
   </div>`;
  if(PQUIZ.picked==null&&q.audio){setTimeout(()=>{try{new Audio(q.audio).play();}catch(e){}},250);}}
function renderPronQuizDone(){const s=PQUIZ.score,n=PQUIZ.items.length,lid=PQUIZ.lid;
  $('#screen').innerHTML=`<div class="card" style="text-align:center;max-width:440px;margin:22px auto"><div style="font-size:42px">🎧</div><h3>${t('pqDone')}</h3><div class="muted" style="margin-top:6px">${t('pqScore')} ${s} / ${n}</div><div style="margin-top:16px;display:flex;gap:8px;justify-content:center"><button class="btn" data-act="pronQuizStart" data-id="${lid}">${t('pqAgain')}</button><button class="btn btn-primary" data-act="pronQuizBack">${t('pqBack')}</button></div></div>`;}
H.pronQuizStart=(lid)=>{const p=(S.prons||[]).find(x=>x.id===lid);if(!p||!(p.pron_quiz||[]).length)return;PQUIZ={lid,items:JSON.parse(JSON.stringify(p.pron_quiz)),idx:0,score:0,picked:null};renderPronQuiz();};
H.pronQuizPlay=()=>{const q=PQUIZ&&PQUIZ.items[PQUIZ.idx];if(q&&q.audio){try{new Audio(q.audio).play();}catch(e){}}};
H.pronQuizPick=(id)=>{if(!PQUIZ||PQUIZ.picked!=null)return;PQUIZ.picked=id;if(id===PQUIZ.items[PQUIZ.idx].ans)PQUIZ.score++;renderPronQuiz();};
H.pronQuizNext=()=>{if(!PQUIZ)return;if(PQUIZ.idx+1>=PQUIZ.items.length){renderPronQuizDone();return;}PQUIZ.idx++;PQUIZ.picked=null;renderPronQuiz();};
H.pronQuizBack=()=>{PQUIZ=null;S.section='content';renderSection();};
/* LANGMENU_V1020 展開／收起；點別的地方或按 Esc 就收起來 */
H.langOpen=(_,b)=>{
  const wrap=b&&b.closest('.lang-wrap'); if(!wrap)return;
  const m=wrap.querySelector('.lang-menu'); if(!m)return;
  const willOpen=m.hidden;
  document.querySelectorAll('.lang-menu').forEach(x=>{x.hidden=true;});
  document.querySelectorAll('.lang-btn').forEach(x=>x.setAttribute('aria-expanded','false'));
  m.hidden=!willOpen;
  b.setAttribute('aria-expanded',m.hidden?'false':'true');};
document.addEventListener('click',(e)=>{
  if(e.target&&e.target.closest&&e.target.closest('.lang-wrap'))return;
  document.querySelectorAll('.lang-menu').forEach(x=>{x.hidden=true;});
  document.querySelectorAll('.lang-btn').forEach(x=>x.setAttribute('aria-expanded','false'));});
document.addEventListener('keydown',(e)=>{if(e.key==='Escape'){
  document.querySelectorAll('.lang-menu').forEach(x=>{x.hidden=true;});}});
H.setLang=(id)=>{S.lang=id;localStorage.setItem('hyc_lang',id);document.documentElement.lang=(id==='cn'?'zh-Hans':id==='en'?'en':id==='vi'?'vi':'zh-Hant');document.body.classList.toggle('lang-cn',id==='cn');
  if(S.me){applyChrome();if($('#screen').dataset.mode==='practice')renderPractice();else renderSection();}else renderGate();};
H.toggleMenu=()=>{$('#menu').classList.toggle('hide');};
/* ===== 個人資料（顯示姓名/信箱/團班；更新密碼） ===== */
H.openProfile=()=>{
  const m=$('#menu');if(m)m.classList.add('hide');
  const ex=document.getElementById('profile-ov');if(ex)ex.remove();
  const me=S.me||{};
  const email=(window.firebase&&firebase.auth&&firebase.auth().currentUser&&firebase.auth().currentUser.email)||me.email||'—';
  let grp=[];try{grp=myGroups();}catch(e){grp=(me.groups||[]);}
  const clsHtml=(grp&&grp.length)?grp.map(g=>{let cm={};try{cm=classMetaOf(g);}catch(e){}let s='';try{s=fmtSched(cm.schedule);}catch(e){}const sHtml=s?esc(s).replace(/(\d{1,2}:\d{2}\s*[–\-~〜]\s*\d{1,2}:\d{2})/g,'<span style="white-space:nowrap">$1</span>'):'';const lines=['<div style="font-weight:700">'+esc(g)+'</div>'];if(sHtml)lines.push('<div style="margin-top:3px;line-height:1.7">🕒 '+sHtml+'</div>');if(cm.textbook)lines.push('<div style="margin-top:3px">📖 '+esc(cm.textbook)+'</div>');return '<div style="padding:2px 0">'+lines.join('')+'</div>';}).join(''):('<span style="color:var(--muted)">'+t('pfNoClass')+'</span>');
  const row=(lb,vl)=>`<div style="display:flex;gap:10px;padding:9px 0;border-bottom:1px solid var(--line,#EEF0F3)"><div style="flex:0 0 92px;color:var(--muted);font-size:13px">${lb}</div><div style="flex:1;min-width:0;font-size:14px;word-break:break-word">${vl}</div></div>`;
  const html=`<div id="profile-ov" style="position:fixed;inset:0;background:rgba(0,0,0,.5);z-index:9999;display:flex;align-items:flex-start;justify-content:center;padding:24px 16px;overflow:auto">
    <div style="background:var(--card,#fff);color:var(--ink,#16202E);max-width:440px;width:100%;border-radius:16px;padding:20px;box-shadow:0 20px 60px rgba(0,0,0,.35)">
      <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px"><span style="font-size:22px">👤</span><h3 style="margin:0;font-size:19px">${t('profile')}</h3><button class="note-close" type="button" data-act="closeProfile" aria-label="close" style="margin-left:auto">✕</button></div>
      ${row(t('pfName'),esc(me.name||'—')+` <span style="color:var(--muted);font-size:12px">· ${t('pfNameHint')}</span>`)}
      ${row(t('pfEmail'),esc(email))}
      ${row(t('pfClass'),clsHtml)}
      <details style="margin-top:14px;border-top:1px solid var(--line,#EEF0F3);padding-top:12px">
        <summary style="cursor:pointer;list-style:none;font-weight:700;display:flex;align-items:center">🔑 ${t('pfPwTitle')}<span style="margin-left:auto;color:var(--muted);font-size:13px;font-weight:400">＋</span></summary>
        <div style="padding-top:12px">
          <div class="field"><label>${t('pfCurPw')}</label><input id="pf-cur" type="password" autocomplete="current-password"></div>
          <div class="field"><label>${t('pfNewPw')}</label><input id="pf-np" type="password" autocomplete="new-password"></div>
          <div class="field"><label>${t('pfNewPw2')}</label><input id="pf-np2" type="password" autocomplete="new-password"></div>
          <div id="pf-pwerr" style="color:#A33227;font-size:13px;min-height:18px;margin:2px 0 6px"></div>
          <button class="btn btn-primary" type="button" style="width:100%;padding:12px;font-size:15px" data-act="changePw">${t('pfSave')}</button>
        </div>
      </details>
    </div></div>`;
  document.body.insertAdjacentHTML('beforeend',html);
};
H.closeProfile=()=>{const el=document.getElementById('profile-ov');if(el)el.remove();};
H.changePw=async(_,btn)=>{
  const cur=(document.getElementById('pf-cur')||{}).value||'',np=(document.getElementById('pf-np')||{}).value||'',np2=(document.getElementById('pf-np2')||{}).value||'';
  const err=document.getElementById('pf-pwerr');const setErr=(m)=>{if(err)err.textContent=m;};
  if(!cur||!np||!np2){setErr(t('pfPwFill'));return;}
  if(np.length<6){setErr(t('pfPwShort'));return;}
  if(np!==np2){setErr(t('pfPwMismatch'));return;}
  setErr('');
  const user=(window.firebase&&firebase.auth&&firebase.auth().currentUser)||null;
  if(!user){setErr(t('errLogin'));return;}
  if(btn){btn.disabled=true;btn.textContent='…';}
  try{
    const cred=firebase.auth.EmailAuthProvider.credential(user.email,cur);
    await user.reauthenticateWithCredential(cred);
    await user.updatePassword(np);
    toast(t('pfPwOk'));
    ['pf-cur','pf-np','pf-np2'].forEach(id=>{const el=document.getElementById(id);if(el)el.value='';});
    setTimeout(()=>H.closeProfile(),700);
  }catch(e){
    const c=((e&&e.code)||'')+'';
    if(c.indexOf('wrong-password')>=0||c.indexOf('invalid-credential')>=0||c.indexOf('invalid-login')>=0)setErr(t('pfPwWrong'));
    else if(c.indexOf('weak-password')>=0)setErr(t('pfPwShort'));
    else if(c.indexOf('too-many-requests')>=0)setErr('請稍後再試（嘗試次數過多）');
    else setErr((e&&e.message)||String(e));
  }finally{if(btn){btn.disabled=false;btn.textContent=t('pfSave');}}
};
H.toggleDark=()=>{S.theme=S.theme==='dark'?'light':'dark';localStorage.setItem('hyc_theme',S.theme);applyTheme();$('#menu').innerHTML=menuHTML();};
H.setFs=(id)=>{S.fs=id;localStorage.setItem('hyc_fs',id);applyTheme();$('#menu').innerHTML=menuHTML();};
H.setAnn=(id)=>{S.ann=id;localStorage.setItem('hyc_ann',id);$('#menu').innerHTML=menuHTML();if(S.me){if($('#screen').dataset.mode==='practice')renderPractice();else renderSection();}};
H.authTab=(id)=>{S.authTab=id;S.gateFix=false;renderGate();};
/* NOREG_V1 讀官網設定：自學會員註冊有沒有開（site.member_reg==='on'） */
setTimeout(async()=>{try{const r=await DB.list('site');const d=(r&&r.length)?r[r.length-1]:{};S.regOn=d.member_reg==='on';
  if(S.regOn&&S.wantReg){S.authTab='reg';S.wantReg=0;}if(S.regOn&&!S.me&&document.getElementById('g-err'))renderGate();}catch(e){}},0);
/* OCREG_V1258 */
H.memSec=(id)=>{S.section=id;S.ocOpen='';S.practiceSet=null;$('#screen').dataset.mode='';window.scrollTo(0,0);renderSection();};
/* OCGO_V1290 會員開哪一課就記一筆，下次進來才知道「上次看到哪裡」。
   寫在本來就有的 __progress 那一筆裡（跟登入紀錄同一筆），不另外開資料表。
   同一課重複點不重複寫。 */
H.ocOpen=(id)=>{S.ocOpen=id;S.section='oc';window.scrollTo(0,0);
  if(S.member&&id)try{
    const _pd=(S.results||[]).find(x=>x&&x.lesson_id==='__progress');
    if(!_pd||_pd.last_oc!==id){
      if(_pd)_pd.last_oc=id;
      DB.upsertResult('__progress',S.me.id,{uid:myUid(),member_id:S.member.id,
        last_oc:id,last_oc_at:now(),last_active:now()}).catch(()=>{});}
  }catch(e){}
  renderSection();};
/* OCGO_V1290 程度篩選 */
H.ocLv=(k)=>{S.ocLv=(k==='all')?'':k;renderSection();};
H.ocBack=()=>{S.ocOpen='';window.scrollTo(0,0);renderSection();};
H.logout=()=>{if(window.firebase&&firebase.auth)firebase.auth().signOut().then(()=>location.reload());else location.reload();};
H.section=(id)=>{S.section=id;S.practiceSet=null;$('#screen').dataset.mode='';window.scrollTo(0,0);renderSection();};
H.speak=(_,b)=>{speak(b.dataset.text);};
let EXAU=null;
H.exAudio=(_,b)=>{const u=b&&b.dataset.url;if(!u)return;try{if(EXAU){EXAU.pause();}EXAU=new Audio(u);EXAU.play();}catch(e){}};
H.vocabPlay=(_,b)=>{vocabPlay(b.dataset.lesson,+b.dataset.di,+b.dataset.vi,b.dataset.text);};
H.star=(_,b)=>{const on=toggleStar(b.dataset.text);b.textContent=on?'★':'☆';b.classList.toggle('on',on);};
H.review=()=>{const due=srsDueList();if(!due.length){toast(t('revDone'));return;}S.review={list:shuffle(due,Math.random()+''),idx:0,flip:false,know:0};$('#screen').dataset.mode='practice';window.scrollTo(0,0);renderReview();};
H.revFlip=()=>{if(S.review){S.review.flip=!S.review.flip;renderReview();}};
H.revGrade=(_,b)=>{const r=S.review;if(!r)return;const v=r.list[r.idx];srsGrade(v.front,b.dataset.know==='1');if(b.dataset.know==='1')r.know++;r.idx++;r.flip=false;if(r.idx>=r.list.length){bumpActivity(r.list.length);renderReviewDone();}else renderReview();};
H.picBig=(_,b)=>{const src=b.getAttribute('data-src')||b.src;if(!src)return;
  let o=document.getElementById('pic-big');
  if(!o){o=document.createElement('div');o.id='pic-big';o.innerHTML='<button class="pb-x" type="button">×</button><img alt="">';
    document.body.appendChild(o);o.addEventListener('click',()=>{o.style.display='none';});}
  o.querySelector('img').src=src;o.style.display='flex';};
H.zi=(_,b)=>{showZiPopup(b.dataset.z,b);};
H.ziClose=()=>hideZiPopup();
H.shadowRec=async(_,b)=>{if(SHADOWMR&&SHADOWMR.state==='recording'){SHADOWMR.stop();return;}if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder)){toast(th('recDenied'));return;}let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:true});}catch(e){toast(th('recDenied'));return;}const chunks=[],idx=S.flashIdx;SHADOWMR=new MediaRecorder(stream);SHADOWMR.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};SHADOWMR.onstop=()=>{const blob=new Blob(chunks,{type:(SHADOWMR&&SHADOWMR.mimeType)||'audio/webm'});stream.getTracks().forEach(tk=>tk.stop());if(SHADOW&&SHADOW.url)URL.revokeObjectURL(SHADOW.url);SHADOW={idx,url:URL.createObjectURL(blob)};SHADOWMR=null;renderCards();try{new Audio(SHADOW.url).play();}catch(e){}};SHADOWMR.start();b.classList.add('recording');b.textContent='⏹';};
H.shadowPlay=()=>{if(SHADOW&&SHADOW.url){try{new Audio(SHADOW.url).play();}catch(e){}}};
Object.assign(I18N.zh,{replay:'↻ 重播'});Object.assign(I18N.cn,{replay:'↻ 重播'});Object.assign(I18N.en,{replay:'↻ Replay'});Object.assign(I18N.vi,{replay:'↻ Phát lại'});
Object.assign(I18N.zh,{listen:'聽',shadowDlg:'逐句跟讀',scoreBtn:'發音',youSaid:'你說'});Object.assign(I18N.cn,{listen:'听',shadowDlg:'逐句跟读',scoreBtn:'发音',youSaid:'你说'});Object.assign(I18N.en,{listen:'Listen',shadowDlg:'Read aloud',scoreBtn:'Score',youSaid:'You said'});Object.assign(I18N.vi,{listen:'Nghe',shadowDlg:'Đọc theo câu',scoreBtn:'Chấm',youSaid:'Bạn nói'});
Object.assign(I18N.zh,{navPron:'發音',pronEmpty:'還沒有發音教材',pronEmptySub:'老師發佈後會出現在這裡',pronZhuyin:'注音',pronPinyin:'拼音',pronPlayHint:'點卡片聽老師發音',handout:'講義',handoutOpen:'開新分頁',handoutDl:'下載',uncat:'未分類',pronQuiz:'聽辨小考',pqPlay:'🔊 播放',pqRight:'答對',pqWrong:'答錯，正解',pqNext:'下一題 →',pqResult:'看結果',pqDone:'聽辨小考完成',pqScore:'答對',pqAgain:'再做一次',pqBack:'返回'});
Object.assign(I18N.cn,{navPron:'发音',pronEmpty:'还没有发音教材',pronEmptySub:'老师發佈后会出现在这里',pronZhuyin:'注音',pronPinyin:'拼音',pronPlayHint:'点卡片听老师发音',handout:'讲义',handoutOpen:'开新分页',handoutDl:'下载',uncat:'未分类',pronQuiz:'听辨小考',pqPlay:'🔊 播放',pqRight:'答对',pqWrong:'答错，正解',pqNext:'下一题 →',pqResult:'看结果',pqDone:'听辨小考完成',pqScore:'答对',pqAgain:'再做一次',pqBack:'返回'});
Object.assign(I18N.en,{navPron:'Sounds',pronEmpty:'No pronunciation material yet',pronEmptySub:'It will appear here once assigned',pronZhuyin:'Zhuyin',pronPinyin:'Pinyin',pronPlayHint:'Tap a card to hear your teacher',handout:'Handout',handoutOpen:'Open',handoutDl:'Download',uncat:'Uncategorized',pronQuiz:'Listening quiz',pqPlay:'🔊 Play',pqRight:'Correct',pqWrong:'Wrong, answer',pqNext:'Next →',pqResult:'See result',pqDone:'Listening quiz done',pqScore:'Correct',pqAgain:'Try again',pqBack:'Back'});
Object.assign(I18N.vi,{navPron:'Phát âm',pronEmpty:'Chưa có tài liệu phát âm',pronEmptySub:'Sẽ hiện ở đây khi được giao',pronZhuyin:'Chú âm',pronPinyin:'Pinyin',pronPlayHint:'Chạm thẻ để nghe giáo viên',handout:'Tài liệu',handoutOpen:'Mở',handoutDl:'Tải về',uncat:'Chưa phân loại',pronQuiz:'Trắc nghiệm nghe',pqPlay:'🔊 Phát',pqRight:'Đúng',pqWrong:'Sai, đáp án',pqNext:'Tiếp →',pqResult:'Xem kết quả',pqDone:'Hoàn thành',pqScore:'Đúng',pqAgain:'Làm lại',pqBack:'Quay lại'});
Object.assign(I18N.zh,{ssSubmit:'送出給老師',ssSubmitted:'已送出，等老師回饋',ssPending:'已送出，老師批改中',ssReviewed:'老師已批改',ssHint:'錄好每一句後按「送出給老師」，老師會聽你的錄音並給回饋',ssNoRec:'還沒有任何錄音，先按 🎤 錄一句'});
Object.assign(I18N.cn,{ssSubmit:'送出给老师',ssSubmitted:'已送出，等老师反馈',ssPending:'已送出，老师批改中',ssReviewed:'老师已批改',ssHint:'录好每一句后按「送出给老师」，老师会听你的录音并给反馈',ssNoRec:'还没有任何录音，先按 🎤 录一句'});
Object.assign(I18N.en,{ssSubmit:'Submit to teacher',ssSubmitted:'Submitted — waiting for feedback',ssPending:'Submitted — being reviewed',ssReviewed:'Reviewed by teacher',ssHint:'Record each line, then submit; your teacher will listen and give feedback',ssNoRec:'No recording yet — tap 🎤 first'});
Object.assign(I18N.vi,{ssSubmit:'Gửi cho giáo viên',ssSubmitted:'Đã gửi — chờ nhận xét',ssPending:'Đã gửi — đang chấm',ssReviewed:'Giáo viên đã chấm',ssHint:'Ghi âm từng câu rồi bấm gửi; giáo viên sẽ nghe và nhận xét',ssNoRec:'Chưa có ghi âm — bấm 🎤 trước'});
Object.assign(I18N.zh,{saveDraft:'儲存答案',draftSaved:'已儲存，還沒送出',draftHint:'可先「儲存答案」保留進度；全部做完再按「送出」，老師才會收到。',resume:'繼續'});Object.assign(I18N.cn,{saveDraft:'保存答案',draftSaved:'已保存，还没送出',draftHint:'可先「保存答案」保留进度；全部做完再按「送出」，老师才会收到。',resume:'继续'});Object.assign(I18N.en,{saveDraft:'Save',draftSaved:'Saved (not submitted)',draftHint:'You can Save to keep progress; press Submit only when done — then the teacher receives it.',resume:'Resume'});Object.assign(I18N.vi,{saveDraft:'Lưu',draftSaved:'Đã lưu (chưa nộp)',draftHint:'Có thể Lưu để giữ tiến độ; làm xong hãy Nộp — giáo viên mới nhận được.',resume:'Tiếp tục'});
let STROKE_WORD='',STROKE_WRITERS=[];
function showStroke(word){const chars=[...(word||'')].filter(c=>/[㐀-鿿]/.test(c));if(!chars.length){toast(t('noCards'));return;}
  if(!window.HanziWriter){toast(LT({zh:'筆順元件還在載入，請稍候再點一次',cn:'笔顺元件还在载入，请稍候再点一次',en:'The stroke-order tool is still loading — please tap again in a moment',vi:'Công cụ nét chữ đang tải, vui lòng bấm lại sau giây lát'}));return;}
  let ov=document.getElementById('stroke-ov');if(ov)ov.remove();
  ov=document.createElement('div');ov.id='stroke-ov';ov.className='stroke-ov';
  ov.innerHTML='<div class="stroke-box"><button class="stroke-x" data-act="strokeClose" aria-label="關閉">✕</button><div class="stroke-chars" id="stroke-chars"></div><div style="text-align:center;margin-top:12px"><button class="btn btn-primary btn-sm" data-act="strokeReplay">'+t('replay')+'</button></div></div>';
  document.body.appendChild(ov);STROKE_WORD=word;renderStroke();}
function renderStroke(){const wrap=document.getElementById('stroke-chars');if(!wrap||!window.HanziWriter)return;wrap.innerHTML='';STROKE_WRITERS=[];
  const chars=[...STROKE_WORD].filter(c=>/[㐀-鿿]/.test(c));
  chars.forEach(c=>{const d=document.createElement('div');d.className='stroke-cell';wrap.appendChild(d);
    try{const w=HanziWriter.create(d,c,{width:118,height:118,padding:5,showOutline:true,strokeColor:'#16202E',outlineColor:'#C0CEE0',radicalColor:'#1E4C86',strokeAnimationSpeed:1,delayBetweenStrokes:240});STROKE_WRITERS.push(w);}catch(e){}});
  let i=0;const next=()=>{if(i>=STROKE_WRITERS.length)return;try{STROKE_WRITERS[i].animateCharacter({onComplete:()=>{i++;setTimeout(next,320);}});}catch(e){i++;next();}};next();}
H.stroke=(_,b)=>showStroke(b.dataset.text);
H.strokeClose=()=>{const ov=document.getElementById('stroke-ov');if(ov)ov.remove();};
H.strokeReplay=()=>renderStroke();
/* ---- 生詞手寫練習：寫多張 → 送給老師批改 ---- */
let HWP=null;const HWP_MAX=12;
function hwL(zh,vi,en){return S.lang==='vi'?vi:(S.lang==='en'?en:zh);}
/* TZS_V1496 prac＝純練字：整課的字排成一排，寫完換下一個，不存也不送給老師。
   Quinn：「我希望的就是有一個地方給學生做手寫，因爲他們真的要手寫才會記得字怎麼寫」。 */
function openHwrite(word,lid,prac,task){if(!word){toast(t('noCards'));return;}
  const ex=prac?null:hwvDocOf(lid,word);
  /* HWONE_V919 ci＝現在在描第幾個字 */
  HWP={word,lid,prac:!!prac,task:task||null,/* WRITEHW_V1566 */ci:0,mode:'quiz',/* HWONLY_V1565 只剩「跟著筆順寫」 */images:(ex&&Array.isArray(ex.images))?ex.images.slice():[],status:(ex&&ex.status)||'draft',comment:(ex&&ex.comment)||''};HWP_STROKES=[];HWP_ERASE=false;HWP_DEMO_OPEN=false;
  let ov=document.getElementById('hw-ov');if(ov)ov.remove();
  ov=document.createElement('div');ov.id='hw-ov';ov.className='stroke-ov';ov.innerHTML=hwriteInner();
  document.body.appendChild(ov);hwRenderQuiz();}
let HWP_WRITERS=[];
function hwRenderDemo(autoplay){const wrap=document.getElementById('hw-demo');if(!wrap||!HWP)return;
  if(!window.HanziWriter){wrap.innerHTML='<div class="hint" style="padding:18px;text-align:center">'+hwL('筆順元件載入中…','Đang tải…','Loading…')+'</div>';setTimeout(()=>hwRenderDemo(autoplay),700);return;}
  /* HWFIX_V1565 示範只畫「現在在練的那一個字」，大小跟底下的練習框一樣，
     所以點開點收都不會把框撐大、也不會把學生描到一半的筆畫洗掉。 */
  wrap.innerHTML='';HWP_WRITERS=[];
  const cs=[...String(HWP.word||'')];const c=cs[(HWP.ci>=0&&HWP.ci<cs.length)?HWP.ci:0]||'';
  if(!c){return;}
  const _z=hwSize();/* HWBIG_V1573 示範要跟底下的練習框一樣大，不然點開會跳一下 */
  const d=document.createElement('div');d.style.cssText='width:'+_z+'px;height:'+_z+'px';wrap.appendChild(d);
  try{const w=HanziWriter.create(d,c,{width:_z,height:_z,padding:8,showOutline:true,
    strokeColor:'#1E4C86',outlineColor:'#D9E3F0',strokeAnimationSpeed:1,delayBetweenStrokes:220});HWP_WRITERS.push(w);}catch(e){}
  const bar=document.createElement('div');
  bar.style.cssText='position:absolute;left:0;right:0;bottom:6px;text-align:center';
  bar.innerHTML='<button class="btn btn-sm" data-act="hwDemoReplay">🔁 '+hwL('重播','Phát lại','Replay')+'</button>';
  wrap.appendChild(bar);
  if(autoplay)hwPlayDemo();}
function hwPlayDemo(){let i=0;const next=()=>{if(i>=HWP_WRITERS.length)return;try{HWP_WRITERS[i].animateCharacter({onComplete:()=>{i++;setTimeout(next,300);}});}catch(e){i++;next();}};next();}
H.hwDemoReplay=()=>hwPlayDemo();
function hwriteInner(){const n=HWP.images.length;
  /* ══════ HWONLY_V1565 只剩「跟著筆順寫」 ══════
     Quinn：「那請你把自由寫功能刪掉」。自由寫（空白米字格＋淡底字＋存這張＋
     送出給老師）整個拿掉，只留 HanziWriter 的筆順練習。
     ⚠ 一起沒了的是「學生把手寫送給老師批改」那條路——自由寫是唯一會產生圖片的模式。
       已經交過的紀錄還在資料庫裡，老師後台也還看得到，只是學生不能再交新的。
     底層那幾支畫布小工具（hwAttach／hwRedraw／hwSnap／hwBlank）故意留著沒刪，
     她哪天想把自由寫加回來，改回來只要幾行。 */
  const _quiz=true;
  /* HWONE_V919 底字本來印整個詞，「火腿蛋吐司」五個字擠在 260px 的格子裡會繞行、疊在一起。
     改成一次只描一個字，底字放回 150px。 */
  const _cs=[...String(HWP.word||'')];
  if(!(HWP.ci>=0&&HWP.ci<_cs.length))HWP.ci=0;
  const _gc=_cs[HWP.ci]||HWP.word;
  const guide=esc(_gc);const gsize=150;
  /* HWPICK_V1572 Quinn：「感覺裡面設計得不夠好設計得好醜」（她截的是整課練字那一版）。
     量到的毛病：
     （一）那個字選單是一個 max-height:96px 的捲動框，而一列大約 39px——
          96 不是 39 的倍數，所以最底下那一列永遠被「切一半」（她的截圖就是這樣）。
     （二）整課練字會有五六十個字，這張捲動框變成整個視窗最搶眼的東西，
          真正要寫的米字格反而被擠到下面。選字是偶爾才用的，不該佔住版面。
     （三）「看筆順示範」卡在選單和米字格中間，把兩個本來該連在一起的東西切開。
     改法：選單預設收起來，變成一行「挑別的字（51）」，要換字才打開；
     打開時高度用整數列（每格固定 36px、間距 6px → 三列剛好 120px），不會再切到一半。 */
  const _pick=(_cs.length>1)?(
    '<details class="hw-pick"'+(HWP_PICK_OPEN?' open':'')+'>'
    +'<summary>'+hwL('挑別的字','Chọn chữ khác','Pick another')+'（'+_cs.length+'）</summary>'
    +'<div class="hw-pick-b">'
    +_cs.map((c,i)=>'<button class="btn btn-sm'+(i===HWP.ci?' btn-accent':'')+'" data-act="hwPick" data-id="'+i+'">'+esc(c)+'</button>').join('')
    +'</div></details>'):'';
  const sent=HWP.status==='submitted'||HWP.status==='reviewed';
  const thumbs=HWP.images.map((im,i)=>`<div style="position:relative;display:inline-block;margin:2px"><img src="${im}" style="width:48px;height:48px;object-fit:contain;border:1px solid var(--line);border-radius:6px;background:#fff"><button data-act="hwDelImg" data-id="${i}" style="position:absolute;top:-6px;right:-6px;background:#A33227;color:#fff;border:none;border-radius:50%;width:18px;height:18px;line-height:16px;cursor:pointer;padding:0">×</button></div>`).join('');
  const _z=hwSize();/* HWBIG_V1573 */
  return `<div class="stroke-box" style="max-width:${_z+44}px;max-height:96vh;overflow:auto">
    <button class="stroke-x" data-act="hwClose" aria-label="關閉">✕</button>
    ${/* WRITEHW_V1566 作業模式：上面寫清楚這個字還要寫幾次、整份還剩幾次 */''}
    ${HWP.task?(function(){const t=HWP.task,need=wtNeed(t),got=wtGot(t.id,_gc);
      const left=wtLeft(t);
      return `<div style="text-align:center;margin-bottom:6px">
        <div style="font-weight:700;font-size:16px">✍️ ${esc(t.title||hwL('寫字作業','Luyện viết','Writing homework'))}</div>
        <div style="font-size:13px;color:${got>=need?'#1F6A54':'#5B6B80'};margin-top:2px">
          ${esc(_gc)}：${hwL('已寫','Đã viết','')} ${got} / ${need} ${hwL('次','lần','')}
          ${got>=need?('　✅ '+hwL('這個字寫完了','Chữ này xong rồi','Done')):''}
          　<span style="color:#5B6B80">${hwL('整份還剩','Còn lại','Left')} ${left} ${hwL('次','lần','')}</span>
        </div></div>`;})():''}
    ${/* WRITEHW_V1566 作業模式上面已經有一行標題了，不要再印一次「手寫練習：夢想」 */''}
    ${HWP.task?'':`<div style="text-align:center;font-weight:700;font-size:17px;margin-bottom:4px">${HWP.prac
      ?('✍️ '+hwL('練字','Luyện viết','Writing practice')+'　<span style="font-weight:400;font-size:14px;color:#5B6B80">'+(HWP.ci+1)+' / '+_cs.length+'</span>')
      :('📝 '+hwL('手寫練習','Luyện viết tay','Handwriting')+'：'+esc(HWP.word))}</div>`}
    ${_pick}
    ${/* HWPICK_V1572 「看筆順示範」本來卡在選字和米字格中間，把它搬到下面
          跟「重寫這個字」「提示這一筆」同一排——那三顆都是「這個字幫我一下」。 */''}
    <div style="position:relative;width:${_z}px;height:${_z}px;margin:0 auto;border:2px solid #C0CEE0;border-radius:12px;background:#fff;overflow:hidden">
      <!-- TZS_V1496 米字格：本來只有一個空的虛線框，字寫出來偏一邊、大小也抓不準。
           中線虛線、對角線更淡，跟練習簿上的格子一樣。 -->
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"
           style="position:absolute;inset:0;width:100%;height:100%;pointer-events:none">
        <line x1="0" y1="0" x2="100" y2="100" stroke="#EAF0F7" stroke-width=".6"/>
        <line x1="100" y1="0" x2="0" y2="100" stroke="#EAF0F7" stroke-width=".6"/>
        <line x1="50" y1="0" x2="50" y2="100" stroke="#D3DEEC" stroke-width=".6" stroke-dasharray="3 2.6"/>
        <line x1="0" y1="50" x2="100" y2="50" stroke="#D3DEEC" stroke-width=".6" stroke-dasharray="3 2.6"/>
      </svg>
      ${_quiz?'':`<div style="position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-size:${gsize}px;color:#FDF3D8;pointer-events:none;user-select:none;font-family:'Kaiti TC','Kaiti','DFKai-SB','BiauKai',serif;line-height:1">${guide}</div>`}
      <div id="hw-quiz" style="position:relative;width:${_z}px;height:${_z}px;touch-action:none"></div>
      ${/* HWFIX_V1565 筆順示範蓋在同一個框上面，所以點開點收框都不會變高、
            底下的字也不用重畫（學生描到一半的筆畫留得住） */''}
      <div id="hw-demo" style="position:absolute;inset:0;background:#fff;display:${HWP_DEMO_OPEN?'block':'none'}"></div>
    </div>
    ${_quiz?`<div id="hw-qmsg" class="hint" style="text-align:center;margin-top:7px;min-height:20px"></div>`:''}
    <div style="display:flex;gap:6px;justify-content:center;margin-top:8px;flex-wrap:wrap">
      ${/* HWPICK_V1572 三顆排一排才不會 2+1 折行，字縮短一點（有圖示看得懂） */''}
      <button class="btn btn-sm" data-act="hwDemoToggle">${HWP_DEMO_OPEN?'▲ '+hwL('收起','Ẩn','Hide'):'▶ '+hwL('看筆順','Thứ tự nét','Strokes')}</button>
      <button class="btn btn-sm" data-act="hwQuizAgain">🔁 ${hwL('重寫','Viết lại','Restart')}</button>
      <button class="btn btn-sm" data-act="hwQuizHint">💡 ${hwL('提示','Gợi ý','Hint')}</button>
    </div>
    ${HWP.prac?`<div style="margin-top:10px;display:flex;gap:6px;justify-content:center;align-items:center">
      <button class="btn btn-sm" data-act="hwPrev" ${HWP.ci<=0?'disabled':''}>◀ ${hwL('上一個','Trước','Prev')}</button>
      <button class="btn btn-primary btn-sm" data-act="hwNext" ${HWP.ci>=_cs.length-1?'disabled':''} style="padding:9px 18px">${hwL('下一個','Tiếp','Next')} ▶</button>
    </div>`:''}
    <div class="hint" style="margin-top:10px;text-align:center">${hwL(
      '一筆一筆照順序寫，寫錯會停在那一筆；連錯兩次會自動提示。',
      'Viết từng nét theo thứ tự; sai sẽ dừng lại ở nét đó, sai hai lần sẽ gợi ý.',
      'Write stroke by stroke in order; a wrong stroke stops there, and after two misses you get a hint.')}</div>
  </div>`;}
/* HWBIG_V1573 Quinn：「視窗能不能大一點」。
   米字格本來寫死 260×260，不管螢幕多大都一樣——手機上還行，電腦上就是一個小方塊。
   改成照畫面算：寬度扣掉視窗左右的留白，高度扣掉視窗裡其他東西
   （標題、挑字那一行、第幾筆、三顆幫忙的、上一個下一個、說明，加起來大約 330px），
   夾在 240～420 之間。小螢幕不會比以前小，大螢幕就撐得開。 */
function hwSize(){
  let w=820,h=900;
  try{w=window.innerWidth||820;h=window.innerHeight||900;}catch(e){}
  const byW=w-76;          /* 視窗左右各 20 的外距 ＋ 盒子左右各 18 的內距 */
  const byH=h-330;         /* 視窗裡除了格子以外的東西 */
  return Math.max(240,Math.min(420,Math.floor(Math.min(byW,byH))));
}
let HWP_STROKES=[],HWP_ERASE=false,HWP_DEMO_OPEN=false;
/* HWPICK_V1572 選字那一塊開著還是收著要記住——換字會整個重畫，不記就每次自己合起來 */
let HWP_PICK_OPEN=false;
/* toggle 事件不會冒泡，所以用捕獲階段聽。學生自己開／收都記得住。 */
try{document.addEventListener('toggle',(e)=>{const t=e.target;
  if(t&&t.classList&&t.classList.contains('hw-pick'))HWP_PICK_OPEN=!!t.open;},true);}catch(e){}
function hwRedraw(cv){const ctx=cv.getContext('2d');ctx.clearRect(0,0,cv.width,cv.height);ctx.lineCap='round';ctx.lineJoin='round';
  HWP_STROKES.forEach(s=>{if(!s.pts||!s.pts.length)return;ctx.globalCompositeOperation=s.erase?'destination-out':'source-over';ctx.strokeStyle='#16202E';ctx.lineWidth=s.erase?30:11;ctx.beginPath();ctx.moveTo(s.pts[0].x,s.pts[0].y);for(let i=1;i<s.pts.length;i++)ctx.lineTo(s.pts[i].x,s.pts[i].y);if(s.pts.length===1)ctx.lineTo(s.pts[0].x+0.1,s.pts[0].y+0.1);ctx.stroke();});
  ctx.globalCompositeOperation='source-over';}
function hwAttach(cv){hwRedraw(cv);let cur=null;
  const pos=e=>{const r=cv.getBoundingClientRect();return {x:(e.clientX-r.left)*(cv.width/r.width),y:(e.clientY-r.top)*(cv.height/r.height)};};
  cv.addEventListener('pointerdown',e=>{cur={erase:HWP_ERASE,pts:[pos(e)]};HWP_STROKES.push(cur);try{cv.setPointerCapture(e.pointerId);}catch(_){}hwRedraw(cv);e.preventDefault();});
  cv.addEventListener('pointermove',e=>{if(!cur)return;cur.pts.push(pos(e));hwRedraw(cv);e.preventDefault();});
  cv.addEventListener('pointerup',()=>{cur=null;});cv.addEventListener('pointerleave',()=>{cur=null;});}
function hwBlank(cv){return !HWP_STROKES.some(s=>s.pts&&s.pts.length&&!s.erase);}
function hwSnap(cv){const out=document.createElement('canvas');out.width=180;out.height=180;const o=out.getContext('2d');o.fillStyle='#fff';o.fillRect(0,0,180,180);o.drawImage(cv,0,0,180,180);return out.toDataURL('image/png');}
function hwRefresh(){const ov=document.getElementById('hw-ov');if(!ov)return;ov.innerHTML=hwriteInner();if(HWP_DEMO_OPEN)hwRenderDemo(false);hwRenderQuiz();/* HWONLY_V1565 */}
/* ══════ HWQUIZ_V1564 跟著筆順寫（教育部筆順學習網那種） ══════
   HanziWriter 的 quiz：學生用手指照順序描，描對才會留下那一筆，描錯停在原地，
   連錯兩次自動把那一筆閃給他看。全部寫完會報「幾筆、錯幾次」。
   ⚠ 筆順資料是 HanziWriter 自己那一份，不是教育部標準字體那一份，
      少數字的筆順可能跟臺灣標準不一樣——這點要跟老師講清楚，不要當成標準答案。 */
let HWQ=null,HWQ_N=0,HWQ_DONE=0,HWQ_MISS=0,HWQ_OK=false;
function hwQuizMsg(bad){
  const el=document.getElementById('hw-qmsg');if(!el)return;
  if(HWQ_OK){el.innerHTML='<b style="color:#1F6A54">✅ '+hwL('寫對了！','Đúng rồi!','Correct!')+'</b>　'
    +hwL('共','Tổng','')+' '+HWQ_N+' '+hwL('筆','nét','strokes')
    +'　'+hwL('錯','Sai','Misses')+' '+HWQ_MISS+' '+hwL('次','lần','');return;}
  el.innerHTML=(bad?'<b style="color:#A33227">✗ '+hwL('這一筆不對，再試一次','Nét này chưa đúng, thử lại','Not this stroke — try again')+'</b>　':'')
    +hwL('第','Nét','Stroke')+' '+(HWQ_DONE+1)+(HWQ_N?(' / '+HWQ_N):'')+' '+hwL('筆','','')
    +(HWQ_MISS?('　'+hwL('錯','Sai','Misses')+' '+HWQ_MISS+' '+hwL('次','lần','')):'');
}
function hwRenderQuiz(){
  const box=document.getElementById('hw-quiz');if(!box||!HWP)return;
  if(!window.HanziWriter){box.innerHTML='<div class="hint" style="padding:16px;text-align:center">'
    +hwL('筆順元件載入中…','Đang tải…','Loading…')+'</div>';setTimeout(hwRenderQuiz,700);return;}
  box.innerHTML='';HWQ=null;HWQ_N=0;HWQ_DONE=0;HWQ_MISS=0;HWQ_OK=false;hwQuizMsg();
  const cs=[...String(HWP.word||'')];const c=cs[(HWP.ci>=0&&HWP.ci<cs.length)?HWP.ci:0]||'';
  const c0=c;/* WRITEHW_V1566 寫完回報用 */
  if(!c||!/[\u3400-\u4DBF\u4E00-\u9FFF\uF900-\uFAFF]/.test(c)){
    box.innerHTML='<div class="hint" style="padding:16px;text-align:center">'
      +hwL('這個不是漢字，沒有筆順','Ký tự này không có thứ tự nét','No stroke data')+'</div>';return;}
  try{
    const _z=hwSize();/* HWBIG_V1573 */
    HWQ=HanziWriter.create(box,c,{width:_z,height:_z,padding:8,
      showCharacter:false,showOutline:true,
      outlineColor:'#D9E3F0',strokeColor:'#16202E',drawingColor:'#1E4C86',
      drawingWidth:18,showHintAfterMisses:2,highlightOnComplete:true,
      onLoadCharDataError:()=>{box.innerHTML='<div class="hint" style="padding:16px;text-align:center">'
        +hwL('這個字還沒有筆順資料，先練別的字','Chữ này chưa có dữ liệu nét','No stroke data for this character')+'</div>';}});
    HWQ.quiz({
      onCorrectStroke:(d)=>{HWQ_DONE=(d&&d.strokeNum!=null)?d.strokeNum+1:HWQ_DONE+1;
        if(d&&d.strokesRemaining!=null)HWQ_N=HWQ_DONE+d.strokesRemaining;hwQuizMsg();},
      onMistake:(d)=>{HWQ_MISS++;if(d&&d.strokeNum!=null)HWQ_DONE=d.strokeNum;
        if(d&&d.strokesRemaining!=null)HWQ_N=HWQ_DONE+d.strokesRemaining;hwQuizMsg(true);},
      onComplete:(d)=>{HWQ_OK=true;if(d&&d.totalMistakes!=null)HWQ_MISS=d.totalMistakes;
        if(!HWQ_N)HWQ_N=HWQ_DONE;hwQuizMsg();
        /* WRITEHW_V1566 作業模式：寫完整個字才算一次 */
        if(HWP&&HWP.task){const c=c0;wtBump(HWP.task.id,c).then(()=>{try{hwTaskTick(c);}catch(e){}});}}
    });
  }catch(e){box.innerHTML='<div class="hint" style="padding:16px;text-align:center">'
    +hwL('這個字還沒有筆順資料，先練別的字','Chữ này chưa có dữ liệu nét','No stroke data')+'</div>';}
}
/* WRITEHW_V1566 作業模式寫完一次之後：把上面那一行次數重寫，
   這個字寫滿了就自動跳下一個還沒寫滿的字；全部寫滿就說一聲。
   這裡只動上面那一行文字，不重畫整個視窗（框才不會跳）。 */
function hwTaskTick(c){
  if(!HWP||!HWP.task)return;
  const t=HWP.task,need=wtNeed(t);
  const head=document.querySelector('#hw-ov .stroke-box');if(!head)return;
  if(wtAllDone(t)){
    const m=document.getElementById('hw-qmsg');
    if(m)m.innerHTML='<b style="color:#1F6A54">🎉 '+hwL('這份寫字作業完成了！','Hoàn thành bài luyện viết!','Writing homework complete!')+'</b>';
    setTimeout(()=>{hwRefresh();},1200);return;
  }
  if(wtGot(t.id,c)>=need){
    const cs=[...String(HWP.word||'')];
    let nx=-1;for(let i=1;i<=cs.length;i++){const k=(HWP.ci+i)%cs.length;
      if(wtGot(t.id,cs[k])<need){nx=k;break;}}
    if(nx>=0){HWP.ci=nx;setTimeout(()=>{hwRefresh();},900);return;}
  }
  setTimeout(()=>{hwRefresh();},700);
}
/* 從待辦點進來：用這份作業指定的那些字開練習 */
H.startWrite=(id)=>{
  const t=(S.writeTasks||[]).find(x=>x&&x.id===id);if(!t)return;
  const cs=wtChars(t);
  if(!cs.length){toast(hwL('這份作業沒有字','Bài này chưa có chữ','No characters'));return;}
  const need=wtNeed(t);
  let i=cs.findIndex(c=>wtGot(t.id,c)<need);if(i<0)i=0;
  openHwrite(cs.join(''),t.lids&&t.lids[0]||'',false,t);
  if(HWP){HWP.ci=i;hwRefresh();}
};
H.hwQuizAgain=()=>hwRenderQuiz();
H.hwQuizHint=()=>{try{if(HWQ&&HWQ.highlightStroke)HWQ.highlightStroke(HWQ_DONE,{duration:900});
  else if(HWQ&&HWQ.animateStroke)HWQ.animateStroke(HWQ_DONE);}catch(e){}};
H.hwDemoToggle=()=>{
  HWP_DEMO_OPEN=!HWP_DEMO_OPEN;
  /* HWFIX_V1565 Quinn：「按『看筆順示範』那邊點完以後，整個框就會跑掉」。
     本來這裡是 hwRefresh()——整個視窗重畫一次，所以高度會變、位置會跳，
     而且更糟的是底下的練習框會跟著重建，學生描到一半的筆畫全部不見。
     改成只把蓋在上面那一層開關掉，框完全不動。 */
  const d=document.getElementById('hw-demo');
  const b=document.querySelector('[data-act="hwDemoToggle"]');
  if(b)b.textContent=HWP_DEMO_OPEN
    ?('▲ '+hwL('收起筆順','Ẩn thứ tự nét','Hide strokes'))
    :('▶ '+hwL('看筆順示範','Xem thứ tự nét','Stroke order'));
  if(!d)return;
  if(HWP_DEMO_OPEN){d.style.display='block';hwRenderDemo(true);}
  else{d.style.display='none';d.innerHTML='';HWP_WRITERS=[];}
};
H.hwrite=(_,b)=>openHwrite(b.dataset.text,b.dataset.lesson);
H.hwClose=()=>{const ov=document.getElementById('hw-ov');if(ov)ov.remove();HWP=null;};
/* HWONE_V919 換一個字來描。畫布上那個是上一個字，直接清掉；已經存起來的張數不受影響。 */
/* HWPICK_V1572 這裡刻意不去動 HWP_PICK_OPEN。
   本來寫成「挑完維持打開」，但是「上一個／下一個」也是走這一支（hwPrev／hwNext），
   結果學生把清單收起來、按下一個，清單又自己打開。
   開或收一律由學生自己決定，toggle 那支聽眾負責記住。 */
H.hwPick=(i)=>{if(!HWP)return;HWP.ci=Number(i)||0;HWP_STROKES=[];HWP_ERASE=false;hwRefresh();/* HWQUIZ_V1564 hwRefresh 裡會重掛 quiz */};
/* TZS_V1496 練字模式：照順序換字。畫到一半的筆畫直接清掉——這裡本來就不存。 */
H.hwPrev=()=>{if(!HWP||HWP.ci<=0)return;H.hwPick(HWP.ci-1);};
H.hwNext=()=>{if(!HWP)return;const n=[...String(HWP.word||'')].length;if(HWP.ci>=n-1)return;H.hwPick(HWP.ci+1);};
/* TZS_V1496 「練這一課的字」：現在詞卡看到的那些生詞，裡面每一個漢字各練一次（去掉重複）。 */
/* HWVOC_V1563 從生詞表按「練這一課的字」：字是那一列的 data-chars 帶過來的 */
H.hwVocAll=(_,b)=>{
  const cs=String((b&&b.dataset&&b.dataset.chars)||'');
  if(!cs){toast(hwL('這一課沒有可以練的字','Chưa có chữ để luyện','No characters yet'));return;}
  openHwrite(cs,(b&&b.dataset&&b.dataset.lesson)||'',true);};
H.hwLesson=()=>{
  const all=(typeof vocabScoped==='function')?vocabScoped():[];
  const seen={},cs=[];
  all.forEach(v=>[...String((v&&v.front)||'')].forEach(c=>{
    if(!/[㐀-䶿一-鿿豈-﫿]/.test(c)||seen[c])return;seen[c]=1;cs.push(c);}));
  if(!cs.length){toast(hwL('這裡沒有可以練的字','Chưa có chữ để luyện','No characters yet'));return;}
  openHwrite(cs.join(''),(all[0]&&all[0].lessonId)||'',true);};
/* HWONLY_V1565 送出給老師是自由寫在用的，整個模式拿掉了，這一段也跟著移除。
   已經交過的紀錄留在資料庫裡，老師後台照樣看得到。 */
/* ---- 課文逐句跟讀 ---- */
let SS=null;
function splitSentences(text){return (text||'').replace(/\r/g,'').split('\n').flatMap(line=>(line.match(/[^。！？!?；;]+[。！？!?；;]*/g)||[])).map(s=>s.trim()).filter(s=>s&&/[㐀-鿿]/.test(s));}
function ssHasAudio(i){const g=SS&&SS.lineSegs&&SS.lineSegs[i];return !!(SS&&SS.audioUrl&&g&&typeof g.s==='number');}
function renderSS(){let ov=document.getElementById('ss-ov');if(ov)ov.remove();ov=document.createElement('div');ov.id='ss-ov';ov.className='stroke-ov';
  const doc=SS.doc,fbm=(doc&&doc.feedback)||{};
  const rows=SS.sents.map((s,i)=>{const rec=SS.recs[i];const note=fbm[i];
    return `<div class="ss-row" id="ss-row-${i}"><div class="ss-sent">${annotate(s)}</div><div class="ss-tools">${ssHasAudio(i)?`<button class="btn btn-sm" data-act="ssPlay" data-i="${i}">▶ ${t('listen')}</button>`:''}<button class="btn btn-sm rec-btn" data-act="ssRec" data-i="${i}" aria-label="跟讀">🎤</button>${rec&&rec.url?`<button class="btn btn-sm" data-act="ssMine" data-i="${i}">▶ ${t('shadowMine')}</button><span class="ss-okmark">✓</span>`:''}</div>${note?`<div class="ss-fb ok" style="display:block">💬 ${t('sentFb')}：${esc(note)}</div>`:''}</div>`;}).join('');
  const reviewed=doc&&doc.status==='reviewed';const submitted=doc&&doc.status==='submitted';
  const banner=reviewed?`<div class="ss-banner ok">✅ ${t('ssReviewed')}${doc.overall?'：'+esc(doc.overall):''}</div>`:submitted?`<div class="ss-banner mid">⏳ ${t('ssPending')}</div>`:`<div class="ss-banner hintbar">${t('ssHint')}</div>`;
  const recCount=Object.keys(SS.recs||{}).filter(i=>SS.recs[i]&&SS.recs[i].url).length;
  const foot=(S.preview&&!S.tryMode)?'':`<div class="ss-foot"><button class="btn btn-accent" id="ss-submit" data-act="ssSubmit" ${recCount?'':'disabled'}>📤 ${S.tryMode?'送出（試做，不會存）':t('ssSubmit')}（${recCount}/${SS.sents.length}）</button></div>`;
  ov.innerHTML=`<div class="stroke-box ss-box"><button class="stroke-x" data-act="ssClose" aria-label="關閉">✕</button><h3 style="margin:0 0 12px;font-size:17px">🗣 ${t('shadowDlg')}</h3>${banner}<div class="ss-list">${rows}</div>${foot}</div>`;
  document.body.appendChild(ov);try{convEl(ov);}catch(e){}}
H.shadowDlg=(key)=>{const p=String(key).split('::');const l=S.lessons.find(x=>x.id===p[0]);if(!l)return;const di=+p[1];const d=lessonDialogues(l)[di];const sents=splitSentences(d&&d.content);if(!sents.length){toast(t('noContent'));return;}
  const doc=shadowDocOf(l.id,di);const recs={};if(doc&&Array.isArray(doc.sents))doc.sents.forEach((sd,i)=>{if(sd&&sd.audio_url)recs[i]={url:sd.audio_url,tr:sd.tr||'',score:sd.score,remote:true};});
  SS={sents,recs,mr:null,audioUrl:(d&&d.audio_url)||'',lineSegs:(d&&Array.isArray(d.line_segments))?d.line_segments:[],lid:l.id,di,title:(d&&d.title)||'',doc};renderSS();};
/* VOCREC_V2098 生詞例句跟讀：SS 的 di 用 'v'+對話序號，不會跟課文跟讀的紀錄混在一起 */
H.shadowVocab=(key)=>{const p=String(key).split('::');const l=S.lessons.find(x=>x.id===p[0]);if(!l)return;const di0=+p[1];const d=lessonDialogues(l)[di0];
  const sents=parseVocab(d&&d.vocabulary).flatMap(v=>(v&&Array.isArray(v.ex))?v.ex:[]).map(x=>String(x||'').replace(/\s+/g,' ').trim()).filter(x=>x&&/[㐀-鿿]/.test(x));
  if(!sents.length){toast(t('noContent'));return;}const di='v'+di0;
  const doc=shadowDocOf(l.id,di);const recs={};if(doc&&Array.isArray(doc.sents))doc.sents.forEach((sd,i)=>{if(sd&&sd.audio_url)recs[i]={url:sd.audio_url,tr:sd.tr||'',score:sd.score,remote:true};});
  SS={sents,recs,mr:null,audioUrl:'',lineSegs:[],lid:l.id,di,title:LT({zh:'生詞例句',cn:'生词例句',en:'Vocabulary examples',vi:'Câu ví dụ từ vựng'})+((d&&d.title)?('・'+d.title):''),doc};renderSS();};
H.ssClose=()=>{try{if(SS&&SS.mr&&SS.mr.state==='recording')SS.mr.stop();}catch(e){}try{speechSynthesis.cancel();}catch(e){}const ov=document.getElementById('ss-ov');if(ov)ov.remove();SS=null;};
H.ssPlay=(_,b)=>{if(!SS)return;const i=+b.dataset.i,row=document.getElementById('ss-row-'+i);try{speechSynthesis.cancel();}catch(e){}document.querySelectorAll('.ss-row.playing').forEach(r=>r.classList.remove('playing'));
  const seg=SS.lineSegs&&SS.lineSegs[i];
  if(SS.audioUrl&&seg&&typeof seg.s==='number'){if(row)row.classList.add('playing');playSegment(SS.audioUrl,seg.s,seg.e);setTimeout(()=>{if(row)row.classList.remove('playing');},Math.max(400,(seg.e-seg.s)*1000+250));return;}
};
H.ssRec=async(_,b)=>{if(!SS)return;const i=+b.dataset.i;
  if(SS.mr&&SS.mr.state==='recording'){SS.mr.stop();return;}
  if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder)){toast(th('recDenied'));return;}
  let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:true});}catch(e){toast(th('recDenied'));return;}
  const chunks=[];SS.mr=new MediaRecorder(stream);SS.mr.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
  try{startShadowRec(i,SS.sents[i]);}catch(e){}
  SS.mr.onstop=()=>{const blob=new Blob(chunks,{type:(SS.mr&&SS.mr.mimeType)||'audio/webm'});stream.getTracks().forEach(tk=>tk.stop());try{stopShadowRec();}catch(e){}const rec=SS.recs[i]||(SS.recs[i]={});if(rec.url&&!rec.remote)URL.revokeObjectURL(rec.url);rec.url=URL.createObjectURL(blob);rec.blob=blob;rec.remote=false;SS.mr=null;renderSS();try{new Audio(rec.url).play();}catch(e){}};
  SS.mr.start();b.classList.add('recording');b.textContent='⏹';};
H.ssMine=(_,b)=>{if(!SS)return;const i=+b.dataset.i;const rec=SS.recs[i];if(rec&&rec.url){try{new Audio(rec.url).play();}catch(e){}}};
/* ---- 口說發音評分（瀏覽器語音辨識） ---- */
function lcsLen(a,b){const n=b.length;if(!a.length||!n)return 0;let prev=new Array(n+1).fill(0);for(let i=1;i<=a.length;i++){const cur=new Array(n+1).fill(0);for(let j=1;j<=n;j++){cur[j]=a[i-1]===b[j-1]?prev[j-1]+1:Math.max(prev[j],cur[j-1]);}prev=cur;}return prev[n];}
function normHan(s){try{return (CONV.cn?CONV.cn(s):s).replace(/[^㐀-鿿]/g,'');}catch(e){return (s||'').replace(/[^㐀-鿿]/g,'');}}
function speechRec(onResult,onErr){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR){onErr&&onErr('nosupport');return;}const r=new SR();r.lang=(S.lang==='cn'?'zh-CN':'zh-TW');r.interimResults=false;r.maxAlternatives=1;r.onresult=e=>{try{onResult((e.results[0][0].transcript)||'');}catch(x){onResult('');}};r.onerror=e=>{onErr&&onErr(e.error||'error');};try{r.start();}catch(e){onErr&&onErr('busy');}}
H.ssScore=(_,b)=>{if(!SS)return;const i=+b.dataset.i,target=SS.sents[i],old=b.innerHTML;b.disabled=true;b.textContent='🎙 …';
  speechRec((tr)=>{b.disabled=false;b.innerHTML=old;const a=normHan(target),c=normHan(tr);const sc=a.length?Math.round(lcsLen(a,c)/a.length*100):0;const fb=document.getElementById('ss-fb-'+i);if(fb){fb.className='ss-fb '+(sc>=80?'ok':sc>=50?'mid':'no');fb.classList.remove('hide');fb.innerHTML='🎯 '+sc+'% · '+t('youSaid')+'：'+esc(tr||'—');}},
  (err)=>{b.disabled=false;b.innerHTML=old;toast(err==='nosupport'?'此瀏覽器不支援語音辨識，請改用電腦版 Chrome':((err==='not-allowed'||err==='service-not-allowed')?th('recDenied'):'辨識失敗，請再說一次')); });};
/* 逐句跟讀：錄音時靜默擷取辨識結果與自動分數（不顯示給學生，僅供老師後臺參考） */
let SHADOWREC=null;
function startShadowRec(i,target){const SR=window.SpeechRecognition||window.webkitSpeechRecognition;if(!SR)return;const r=new SR();r.lang=(S.lang==='cn'?'zh-CN':'zh-TW');r.interimResults=false;r.maxAlternatives=1;
  r.onresult=e=>{let tr='';try{tr=e.results[0][0].transcript||'';}catch(x){}const a=normHan(target),c=normHan(tr);const sc=a.length?Math.round(lcsLen(a,c)/a.length*100):0;const rec=(SS&&SS.recs)?(SS.recs[i]||(SS.recs[i]={})):null;if(rec){rec.tr=tr;rec.score=sc;}};
  r.onerror=()=>{};SHADOWREC=r;try{r.start();}catch(e){}}
function stopShadowRec(){if(SHADOWREC){try{SHADOWREC.stop();}catch(e){}SHADOWREC=null;}}
H.ssSubmit=async()=>{if(!SS)return;if(S.preview){if(S.tryMode)toast(LT({zh:'試做：正式使用時，錄音會送去給老師聽（現在不會存）',cn:'试做：正式使用时，录音会送去给老师听（现在不会存）',en:'Demo mode: in real use the recording is sent to your teacher (nothing is saved now)',vi:'Chế độ thử: khi dùng thật, bản ghi âm sẽ gửi cho giáo viên nghe (bây giờ chưa lưu)'}));return;}
  const recd=Object.keys(SS.recs||{}).filter(i=>SS.recs[i]&&SS.recs[i].url);
  if(!recd.length){toast(t('ssNoRec'));return;}
  const btn=document.getElementById('ss-submit');if(btn){btn.disabled=true;btn.textContent=t('sentSaving');}
  try{const u=myUid();const sents=[];
    for(let i=0;i<SS.sents.length;i++){const rec=SS.recs[i];const item={t:SS.sents[i]};
      if(rec&&rec.blob){item.audio_url=await uploadSpeak(rec.blob,'shadow_'+SS.lid+'_'+SS.di+'_'+i);item.tr=rec.tr||'';item.score=(typeof rec.score==='number'?rec.score:null);}
      else if(rec&&rec.url){item.audio_url=rec.url;item.tr=rec.tr||'';item.score=(typeof rec.score==='number'?rec.score:null);}
      sents.push(item);}
    const existing=shadowDocOf(SS.lid,SS.di);
    const payload={kind:'shadow',lesson_id:'__shadow__',shadow_lesson:SS.lid,shadow_di:SS.di,dlg_title:SS.title||'',uid:u,student_id:S.me.id,student_name:S.me.name||'',sents,status:'submitted',submitted_at:now()};
    if(existing&&existing.id){await DB.update('results',existing.id,Object.assign({},payload,{feedback:existing.feedback||{},overall:existing.overall||''}));}
    else{await DB.insert('results',payload);}
    const rAll=u?await DB.listWhere('results','uid',u):(await DB.list('results')).filter(x=>x.student_id===S.me.id);splitResults(rAll);
    SS.doc=shadowDocOf(SS.lid,SS.di);bumpActivity(1);toast(t('ssSubmitted'));renderSS();
  }catch(e){toast((e&&e.message)||'送出失敗，請重試');if(btn){btn.disabled=false;btn.textContent='📤 '+t('ssSubmit');}}};
H.dictation=()=>{S.dictSetup=S.dictSetup||{lesson:'all',seg:'all'};$('#screen').dataset.mode='';window.scrollTo(0,0);renderDictSetup();};
H.dictLesson=(id)=>{S.dictSetup=S.dictSetup||{lesson:'all',seg:'all'};S.dictSetup.lesson=id;renderDictSetup();};
H.dictSeg=(id)=>{S.dictSetup=S.dictSetup||{lesson:'all',seg:'all'};S.dictSetup.seg=id;renderDictSetup();};
H.dictStart=()=>{const list=dictWords();if(!list.length){toast(t('noCards'));return;}S.dict={list:shuffle(list,Math.random()+''),idx:0,checked:false,val:'',right:0,ok:false};$('#screen').dataset.mode='practice';window.scrollTo(0,0);renderDictation();};
H.dictReplay=()=>{const dd=S.dict;if(!dd)return;const v=dd.list[dd.idx];dictPlay(v);};
H.dictCheck=async()=>{const dd=S.dict;if(!dd||dd.checked)return;
  if(dd.hand){const cv=document.getElementById('qz-hw-'+dd.idx);
    const url0=canvasDataURL(cv,900);
    if(!url0){toast(t('hwEmpty'));return;}
    const btn=document.querySelector('[data-act="dictCheck"]');if(btn){btn.disabled=true;btn.textContent=t('hwSaving');}
    let url=url0;try{url=await uploadHw(url0,(dd.quiz&&dd.quiz.id||'q')+'-'+dd.idx);}catch(e){}
    dd.val=url;dd.ok=null;dd.checked=true;
    const vv=dd.list[dd.idx]||{};
    const qtxt=(dd.mode==='audio')?('\ud83c\udf99\ufe0f '+t('qzTeacherAudio')):(vv.qtext||vv.py||vv.back||vv.front||'');
    (dd.log=dd.log||[]).push({q:qtxt,a:url,c:((vv.ans&&vv.ans.length)?vv.ans.join(' / '):(vv.front||'')),ok:false,pend:true,hand:true});
    renderDictation();return;}
  const inp=document.getElementById('dict-in');dd.val=inp?inp.value:'';const v=dd.list[dd.idx];
  if(v&&v.manual){dd.ok=null;dd.checked=true;(dd.log=dd.log||[]).push({q:(dd.mode==='custom')?(v.qtext||''):((dd.mode==='live')?(v.qtext||''):('🎙️ '+t('qzTeacherAudio'))),k:v.kid||'',a:dd.val,c:'',ok:false,pend:true});renderDictation();return;}const _punc=/[\s，。？！；：、「」『』（）〈〉《》【】,.?!;:'"()\u2018\u2019\u201c\u201d]/g;const norm=s=>{try{return (CONV.cn?CONV.cn(s):s).toLowerCase().replace(_punc,'');}catch(e){return (s||'').toLowerCase().replace(_punc,'');}};const accepts=((dd.mode==='custom'||dd.mode==='audio'||dd.mode==='live')&&v.ans&&v.ans.length)?v.ans:[v.front];dd.ok=norm(dd.val)!==''&&accepts.some(a=>norm(a)===norm(dd.val));if(dd.ok)dd.right++;dd.checked=true;
  if(dd.quiz){const md=dd.mode||'dict';const c=(md==='custom'||md==='audio'||md==='live')?accepts.join(' / '):v.front;const q=(md==='audio')?'🎙️ 老師的錄音':(md==='live')?(v.qtext||''):(md==='custom')?(v.qtext||''):(md==='cloze')?clozeSentence(v):(md==='pinyin')?(v.py||''):(md==='mean')?(v.back||''):'';(dd.log=dd.log||[]).push({q,a:dd.val,c,ok:dd.ok});}
  renderDictation();};
H.dictNext=()=>{const dd=S.dict;if(!dd)return;if(dd.idx+1>=dd.list.length){bumpActivity(dd.list.length);
    if(dd.quiz){const q=dd.quiz,right=dd.right,total=dd.list.length,log=dd.log||[];S.dict=null;$('#screen').dataset.mode='';
      const _pend=(log||[]).filter(x=>x&&x.pend).length;
      /* QKEY_V1017 整份都等老師批改的時候，顯示 0 分會讓學生以為自己全錯 */
      const _allPend=(_pend>0&&_pend>=total);
      $('#screen').innerHTML=_allPend
        ? `<div class="card" style="text-align:center;padding:30px"><div style="font-size:44px">✅</div><h3 style="margin:10px 0">${esc(q.title)}</h3><div class="muted">${esc(wbL({zh:'已經送出給老師了',cn:'已经送出给老师了',en:'Sent to your teacher',vi:'Đã nộp cho giáo viên'}))}</div><div class="hint" style="margin-top:8px">${esc(wbL({zh:'老師看過之後才會有分數，先休息一下。',cn:'老师看过之后才会有分数，先休息一下。',en:'Your score appears after your teacher reviews it.',vi:'Có điểm sau khi giáo viên xem bài.'}))}</div><button class="btn btn-primary" style="margin-top:16px" data-act="section" data-id="work">${t('finishBack')}</button></div>`
        : `<div class="card" style="text-align:center"><div style="font-size:40px">📝</div><h3>${esc(q.title)}</h3><div class="muted" style="margin-top:6px">${t('acc')} ${right} / ${total}</div>${_pend?`<div class="hint" style="margin-top:6px">⏳ ${_pend} ${t('qzPendN')}</div>`:''}<div class="hint" style="margin-top:6px">${S.preview?(S.tryMode?'🎒 試做：成績沒有存檔':''):t('quizSaved')}</div><button class="btn btn-primary" style="margin-top:14px" data-act="section" data-id="work">${t('finishBack')}</button></div>`;
      H.saveQuizResult(q.id,right,total,log);return;}
    S.dict=null;$('#screen').dataset.mode='';$('#screen').innerHTML=`<div class="card" style="text-align:center"><div style="font-size:40px">🎉</div><h3>${t('dictFinish')}</h3><div class="muted" style="margin-top:6px">${t('acc')} ${dd.right} / ${dd.list.length}</div><button class="btn btn-primary" style="margin-top:14px" data-act="section" data-id="cards">${t('finishBack')}</button></div>`;return;}dd.idx++;dd.checked=false;dd.val='';dd.ok=false;if(dd.mode==='choice')renderQuizChoice();else renderDictation();};
H.qzHwClear=()=>{const dd=S.dict;if(!dd)return;const cv=document.getElementById('qz-hw-'+dd.idx);
  if(cv){const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);cv.dataset.drawn='';}};
H.qzAudReplay=()=>{const a=document.getElementById('qz-aud');if(a){try{a.currentTime=0;a.play().catch(()=>{});}catch(e){}}};
H.quizPick=(_,b)=>{const val=(b&&b.dataset&&b.dataset.v)||'';const dd=S.dict;if(!dd||dd.checked)return;dd.checked=true;dd.val=val;const v=dd.list[dd.idx];dd.ok=(val===v.back);if(dd.ok)dd.right++;(dd.log=dd.log||[]).push({q:v.front,a:val,c:v.back,ok:dd.ok});renderQuizChoice();};
function clozeSentence(v){const f=(v&&v.front)||'';const ex=(v.ex||[]).find(s=>s.indexOf(f)>=0)||(v.ex||[])[0]||'';return f?ex.replace(f,'＿＿'):ex;}
function parseQuizItems(text){return (text||'').split('\n').map(l=>l.trim()).filter(Boolean).map(l=>{const i=l.search(/[=＝]/);if(i<0)return null;const q=l.slice(0,i).trim();const a=l.slice(i+1).split(/[\/／]/).map(s=>s.trim()).filter(Boolean);return (q&&a.length)?{q,a}:null;}).filter(Boolean);}
H.vocabEx=(id)=>{const el=document.getElementById('vex-'+id);if(el)el.classList.toggle('hide');};
/* GAMEHW_V1553 去玩翻牌作業。遊戲頁（games.html）看到 ?task= 就會自己把老師指定的
   那幾課生詞排成一盤，配完它會把成績寫回學生自己的漢字紀錄，這邊不用做任何事。 */
H.startGame=(id)=>{const t=(S.gameTasks||[]).find(x=>x&&x.id===id);if(!t)return;
  try{location.href='games.html?task='+encodeURIComponent(id);}catch(e){}};
H.startQuiz=(id)=>{const qz=(S.quizzes||[]).find(x=>x.id===id);if(!qz)return;const mode=qz.mode||'dict';
  if(mode==='audio'){const arr=(qz.quiz_audio||[]).filter(x=>x&&x.url);
    if(!arr.length){toast(t('noCards'));return;}
    /* QKEY_V1017 答案收起來之後 it.ans 是空的，這一題就走「等老師批改」。kid 要帶回去給老師對答案。 */
    const list=shuffle(arr.map(it=>{const a=String(it.ans||'').split(/[\/／]/).map(x=>x.trim()).filter(Boolean);return {audioUrl:it.url,kid:it.kid||'',front:a[0]||'',ans:a,manual:!a.length};}),Math.random()+'');
    S.dict={list,idx:0,checked:false,val:'',right:0,ok:false,quiz:{id:qz.id,title:qz.title||t('quizDefTitle')},mode:'audio',hand:!!qz.handwrite};
    $('#screen').dataset.mode='practice';window.scrollTo(0,0);renderDictation();return;}
  if(mode==='live'){
    /* QKEY_V1017 答案收起來之後只留句數，每一句都是空答案＝等老師批改 */
    const lines=(qz.key_hidden&&!String(qz.quiz_live||'').trim())
      ? new Array(Math.max(0,Number(qz.quiz_live_n)||0)).fill('')
      : String(qz.quiz_live||'').split('\n');
    while(lines.length&&!String(lines[lines.length-1]).trim())lines.pop();
    if(!lines.length){toast(t('noCards'));return;}
    const list=lines.map((ln,i)=>{
      const raw=String(ln||'').trim();
      const a=(raw&&raw!=='-'&&raw!=='－'&&raw!=='—')?raw.split(/[\/／]/).map(x=>x.trim()).filter(Boolean):[];
      return {qtext:wbL({zh:'第 '+(i+1)+' 句',cn:'第 '+(i+1)+' 句',en:'Sentence '+(i+1),vi:'Câu '+(i+1)}),kid:'k'+i,front:a[0]||'',ans:a,manual:!a.length};});
    LQ={id:qz.id,title:qz.title||t('quizDefTitle'),list:list,vals:list.map(()=>''),hand:!!qz.handwrite,done:false};
    $('#screen').dataset.mode='live';window.scrollTo(0,0);renderLiveQuiz();return;}
  if(mode==='custom'){
    /* QKEY_V1017 答案收起來之後題目在 quiz_q，沒有答案＝等老師批改 */
    const items=(qz.key_hidden&&Array.isArray(qz.quiz_q))
      ? qz.quiz_q.map(x=>({q:(x&&x.q)||'',a:[],kid:(x&&x.kid)||''}))
      : parseQuizItems(qz.quiz_items).map(x=>Object.assign({kid:''},x));
    if(!items.length){toast(t('noCards'));return;}
    const list=shuffle(items.map(it=>({qtext:it.q,kid:it.kid||'',front:(it.a||[])[0],ans:it.a||[],manual:!(it.a||[]).length})),Math.random()+'');
    S.dict={list,idx:0,checked:false,val:'',right:0,ok:false,quiz:{id:qz.id,title:qz.title||t('quizDefTitle')},mode:'custom',hand:!!qz.handwrite};
    $('#screen').dataset.mode='practice';window.scrollTo(0,0);renderDictation();return;}
  const src=S.lessons.find(x=>x.id===qz.source_lesson);
  const seen=new Set();let words=[];(src?lessonVocab(src):[]).forEach(v=>{if(v.front&&/[㐀-鿿]/.test(v.front)&&!seen.has(v.front)){seen.add(v.front);words.push(v);}});
  if(mode==='mean'||mode==='choice')words=words.filter(v=>(v.back||'').trim());
  if(mode==='cloze')words=words.filter(v=>v.ex&&v.ex.length);
  if(words.length<(mode==='choice'?2:1)){toast(t('noCards'));return;}
  S.dict={list:shuffle(words,Math.random()+''),idx:0,checked:false,val:'',right:0,ok:false,quiz:{id:qz.id,title:qz.title||t('quizDefTitle')},mode,hand:!!qz.handwrite};
  $('#screen').dataset.mode='practice';window.scrollTo(0,0);if(mode==='choice')renderQuizChoice();else renderDictation();};
H.saveQuizResult=async(quizId,right,total,log)=>{if(S.preview)return;try{const u=myUid();
  const existing=(S.quizResults||[]).find(x=>x.quiz_id===quizId);
  const payload={kind:'quizresult',lesson_id:'__quiz__',quiz_id:quizId,uid:u,student_id:S.me.id,student_name:S.me.name||'',score:right,total,answers:(log||[]),completed_at:now()};
  if(existing&&existing.id)await DB.update('results',existing.id,payload);else await DB.insert('results',payload);
  try{const _qz=(S.quizzes||[]).find(x=>x.id===quizId);const T=(_qz&&_qz.title)||'隨堂小考';const wrong=(log||[]).map((x,i)=>({x,i})).filter(o=>o.x&&o.x.ok===false&&!o.x.pend)
      .map(o=>({k:'qz:'+quizId+':'+(o.x.q||o.i),src:'quiz',title:T,q:String(o.x.q||''),a:String(o.x.a||''),c:String(o.x.c||''),lid:quizId}));
    await mistAdd(wrong);}catch(e){}
  const rAll=u?await DB.listWhere('results','uid',u):(await DB.list('results')).filter(x=>x.student_id===S.me.id);
  splitResults(rAll);
}catch(e){toast(e.message);}};
H.submitDisc=async(arg,b)=>{if(S.preview){if(S.tryMode)toast(LT({zh:'試做：正式使用時，這裡會送去給老師批改（現在不會存）',cn:'试做：正式使用时，这里会送去给老师批改（现在不会存）',en:'Demo mode: in real use this is sent to your teacher to correct (nothing is saved now)',vi:'Chế độ thử: khi dùng thật, phần này sẽ gửi cho giáo viên chấm (bây giờ chưa lưu)'}));return;}const p=String(arg).split('::');const lid=p[0];const di=p.length>1?p[1]:null;
  const lscope=document.getElementById('ls-'+lid)||(b&&b.closest('.ls-card'))||(b&&b.closest('.card'));if(!lscope)return;
  let scope=lscope,pre=null; // di 指定時，只收集這一段（對話／短文）的作答，不送其他段
  if(di!=null){const blk=(b&&b.closest('[data-disc-di]'))||lscope.querySelector('[data-disc-di="'+di+'"]');if(blk){scope=blk;pre=di+'_';}}
  const collected={};scope.querySelectorAll('.disc-ans').forEach(el=>{const v=(el.value||'').trim();if(v)collected[el.dataset.k]=v;});
  if(!Object.keys(collected).length){toast(t('discEmpty'));return;}
  if(b){b.disabled=true;b.textContent=t('sentSaving');}
  try{const u=myUid();const existing=discDocOf(lid);
    let answers=Object.assign({},(existing&&existing.answers)||{}); // 合併：只更新這一段，不蓋掉其他段已送出的答案
    if(pre){Object.keys(answers).forEach(k=>{if(k.indexOf(pre)===0)delete answers[k];});}
    answers=Object.assign(answers,collected);
    const payload={kind:'discussion',lesson_id:'__discussion__',disc_lesson:lid,uid:u,student_id:S.me.id,student_name:S.me.name||'',answers,status:'submitted',submitted_at:now()};
    if(existing&&existing.id){await DB.update('results',existing.id,Object.assign({},payload,{feedback:existing.feedback||{},overall:existing.overall||'',notes:existing.notes||{}}));}
    else{await DB.insert('results',payload);}
    const rAll=u?await DB.listWhere('results','uid',u):(await DB.list('results')).filter(x=>x.student_id===S.me.id);splitResults(rAll);
    bumpActivity(1);toast(t('discSaved'));
    if(di!=null){if(b){b.disabled=false;b.textContent=t('discResubmit');b.classList.add('btn-accent');}} // 單段送出：不整頁重繪，保留其他段作答中的內容
    else renderContent();
  }catch(e){toast(e.message);if(b){b.disabled=false;b.textContent=t('discSubmit');}}};
H.submitGprac=async(key,b)=>{if(S.preview){if(S.tryMode)toast(LT({zh:'試做：正式使用時，這個語法的練習會送去給老師批改（現在不會存）',cn:'试做：正式使用时，这个语法的练习会送去给老师批改（现在不会存）',en:'Demo mode: in real use this grammar exercise is sent to your teacher to correct (nothing is saved now)',vi:'Chế độ thử: khi dùng thật, bài luyện ngữ pháp này sẽ gửi cho giáo viên chấm (bây giờ chưa lưu)'}));return;}
  const p=String(key).split('::');const lid=p[0];const gp=p.length>1?Number(p[1]):null;
  let pool=questionsOf(lid).filter(q=>q.bank!=='hw'&&q.type!=='note');
  if(gp!=null)pool=pool.filter(q=>q.gp_index===gp);
  if(!pool.length)return;
  const newAns={};pool.forEach(q=>{const r=readResp(q);if(r==null)return;
    if(typeof r==='string'){if(r.trim()!=='')newAns[q.id]=r;return;}
    if(Array.isArray(r)){const has=r.some(x=>x&&((typeof x==='string'&&x.trim()!=='')||(x.t!=null&&String(x.t).trim()!=='')||(Array.isArray(x.s)&&x.s.length)));if(has)newAns[q.id]=r;return;}
    newAns[q.id]=r;});
  if(!Object.keys(newAns).length){toast(gpLab('empty'));return;}
  if(b){b.disabled=true;b.textContent=t('sentSaving');}
  try{const u=myUid();const existing=gpracDocOf(lid);
    const answers=Object.assign({},(existing&&existing.answers)||{},newAns); // 合併：單獨送出不蓋掉其他語法已送出的答案
    const payload={kind:'gprac',lesson_id:'__gprac__',gprac_lesson:lid,uid:u,student_id:S.me.id,student_name:S.me.name||'',answers,status:'submitted',submitted_at:now()};
    if(existing&&existing.id){await DB.update('results',existing.id,Object.assign({},payload,{feedback:existing.feedback||{},overall:existing.overall||''}));}
    else{await DB.insert('results',payload);}
    const rAll=u?await DB.listWhere('results','uid',u):(await DB.list('results')).filter(x=>x.student_id===S.me.id);splitResults(rAll);
    bumpActivity(pool.length||1);toast(t('discSaved')||'已送出');
    if(gp==null)renderContent(); // 一併送出→重繪顯示整體狀態；單獨送出→只更新該鈕，保留其他語法作答中的內容
    else if(b){b.disabled=false;b.textContent=gpLab('psent');b.classList.add('btn-accent');}
  }catch(e){toast(e.message);if(b){b.disabled=false;b.textContent=gp!=null?(S.lang==='en'?'Submit':(S.lang==='vi'?'Gửi':'送出')):gpLab('submitAll');}}};
/* ===== 撤回已繳交作業 ＋ 自動儲存草稿（問題與討論／語法練習），關頁後下次打開仍在 ===== */
H.recallDisc=async(lid)=>{if(S.preview)return;const doc=discDocOf(lid);if(!doc||(doc.status!=='submitted'&&doc.status!=='reviewed'))return;
  if(doc.status==='reviewed'&&!confirm(t('swRecallConfirm')))return;
  try{await DB.update('results',doc.id,{status:'draft',saved_at:now()});doc.status='draft';doc.saved_at=now();toast(t('discRecalled'));renderContent();}catch(e){toast(e.message);}};
H.recallGprac=async(lid)=>{if(S.preview)return;const doc=gpracDocOf(lid);if(!doc||(doc.status!=='submitted'&&doc.status!=='reviewed'))return;
  if(doc.status==='reviewed'&&!confirm(t('swRecallConfirm')))return;
  try{await DB.update('results',doc.id,{status:'draft',saved_at:now()});doc.status='draft';doc.saved_at=now();toast(gpLab('recalled'));renderContent();}catch(e){toast(e.message);}};
/* 收回單一份已繳交作業（任一題型：練習／問題與討論／語法練習／造句／跟讀／手寫） */
async function reloadMineResults(){const u=myUid();const rAll=u?await DB.listWhere('results','uid',u):(await DB.list('results')).filter(x=>x.student_id===S.me.id);splitResults(rAll);}
H.recallDoc=async(id)=>{if(S.preview||!id)return;
  const doc=[].concat(S.results||[],S.discussions||[],S.gpracs||[],S.sentences||[],S.shadows||[],S.hwvs||[]).find(x=>x&&x.id===id);
  if(doc&&doc.status==='reviewed'&&!confirm(t('swRecallConfirm')))return;
  try{await DB.update('results',id,{status:'draft',saved_at:now()});await reloadMineResults();toast(t('discRecalled'));renderContent();}catch(e){toast(e.message);}};
/* RECALLT_V1568 這顆只有測試帳號看得到（按鈕本來就有擋），這裡把同一條件補在動作上，
   「（測試用）」三個字才名副其實——一般學生就算用別的方法叫到這支也不會動。
   單份收回（每一份自己的 ↩️）不受影響，那是所有學生都能用的。 */
H.recallAll=async()=>{if(S.preview)return;
  if(!(S.me&&S.me.is_test))return;
  const all=[].concat((S.results||[]).filter(x=>x.status==='pending'||x.status==='done'),(S.discussions||[]).filter(x=>x.status==='submitted'||x.status==='reviewed'),(S.gpracs||[]).filter(x=>x.status==='submitted'||x.status==='reviewed'),(S.sentences||[]).filter(x=>x.status==='submitted'||x.status==='reviewed'),(S.shadows||[]).filter(x=>x.status==='submitted'||x.status==='reviewed'),(S.hwvs||[]).filter(x=>x.status==='submitted'||x.status==='reviewed'));
  if(!all.length){toast(LT({zh:'目前沒有已送出的作業',cn:'目前没有已送出的作业',en:'You have no submitted homework right now',vi:'Hiện chưa có bài nào đã nộp'}));return;}
  if(!confirm(LT({zh:'確定把全部 '+all.length+' 份已送出的作業收回嗎？\n收回後會變成「作答中」，可以重新作答與送出。',
    cn:'确定把全部 '+all.length+' 份已送出的作业收回吗？\n收回后会变成「作答中」，可以重新作答与送出。',
    en:'Take back all '+all.length+' submitted assignments?\nThey go back to “In progress”, so you can answer and submit again.',
    vi:'Thu hồi toàn bộ '+all.length+' bài đã nộp?\nCác bài sẽ trở lại “Đang làm”, bạn có thể làm và nộp lại.'})))return;
  try{for(const d of all){if(d&&d.id)await DB.update('results',d.id,{status:'draft',saved_at:now()});}await reloadMineResults();toast(LT({zh:'已全部收回（'+all.length+' 份）',cn:'已全部收回（'+all.length+' 份）',en:'All '+all.length+' submissions taken back',vi:'Đã thu hồi tất cả ('+all.length+' bài)'}));renderContent();}catch(e){toast(e.message);}};
H.discDraft=(lid)=>{if(S.preview)return;clearTimeout(H._discT);H._discT=setTimeout(async()=>{
  const scope=document.getElementById('ls-'+lid);if(!scope)return;const existing=discDocOf(lid);
  if(existing&&(existing.status==='submitted'||existing.status==='reviewed'))return; // 已送出的不覆寫
  const collected={};scope.querySelectorAll('.disc-ans').forEach(el=>{const v=(el.value||'').trim();if(v)collected[el.dataset.k]=v;});
  if(!Object.keys(collected).length)return;
  try{const u=myUid();const answers=Object.assign({},(existing&&existing.answers)||{},collected);
    const payload={kind:'discussion',lesson_id:'__discussion__',disc_lesson:lid,uid:u,student_id:S.me.id,student_name:S.me.name||'',answers,status:'draft',saved_at:now()};
    if(existing&&existing.id){await DB.update('results',existing.id,payload);Object.assign(existing,payload);}
    else{const d=await DB.insert('results',payload);(S.discussions=S.discussions||[]).push(d);}
    const h=scope.querySelector('.disc-draft-hint');if(h){h.textContent=t('draftSaved');clearTimeout(H._discHT);H._discHT=setTimeout(()=>{if(h)h.textContent='';},2500);}
  }catch(e){}
},1200);};
H.clNote=(lid)=>{if(S.preview)return;clearTimeout(H._clT);H._clT=setTimeout(async()=>{
  const scope=document.getElementById('ls-'+lid);if(!scope)return;
  const collected={};scope.querySelectorAll('.cl-note-in').forEach(el=>{const v=(el.value||'').trim();if(v)collected[el.dataset.k]=v;});
  const existing=discDocOf(lid);
  try{const u=myUid();
    const notes=Object.assign({},(existing&&existing.notes)||{},collected);
    if(existing&&existing.id){await DB.update('results',existing.id,{notes});existing.notes=notes;}
    else{const d=await DB.insert('results',{kind:'discussion',lesson_id:'__discussion__',disc_lesson:lid,uid:u,
      student_id:S.me.id,student_name:S.me.name||'',answers:{},notes,status:'draft',saved_at:now()});
      (S.discussions=S.discussions||[]).push(d);}
    const h=scope.querySelector('.disc-draft-hint');
    if(h){h.textContent=t('draftSaved');clearTimeout(H._clHT);H._clHT=setTimeout(()=>{if(h)h.textContent='';},2500);}
  }catch(e){}
},1200);};
H.clSave=async(lid)=>{
  const scope=document.getElementById('ls-'+lid);if(!scope)return;
  const btn=scope.querySelector('.cl-save-btn');const lab=scope.querySelector('.cl-saved-at');
  const LB=(o)=>(typeof wbL==='function'?wbL(o):o.zh);
  const savedLab=LB({zh:'上次儲存',cn:'上次保存',en:'Last saved',vi:'Lưu lần cuối'});
  const face=btn?btn.innerHTML:'';
  if(S.preview){toast(LB({zh:'試做模式不會存檔',cn:'试做模式不会存档',en:'Try mode does not save',vi:'Chế độ thử không lưu'}));return;}
  clearTimeout(H._clT);clearTimeout(H._discT);
  if(btn){btn.disabled=true;btn.innerHTML='💾 '+LB({zh:'儲存中…',cn:'保存中…',en:'Saving…',vi:'Đang lưu…'});}
  try{
    const notesC={};scope.querySelectorAll('.cl-note-in').forEach(el=>{const v=(el.value||'').trim();if(v)notesC[el.dataset.k]=v;});
    const ansC={};scope.querySelectorAll('.disc-ans').forEach(el=>{const v=(el.value||'').trim();if(v)ansC[el.dataset.k]=v;});
    let existing=discDocOf(lid);
    const locked=!!(existing&&(existing.status==='submitted'||existing.status==='reviewed'));
    const ts=now();
    const notes=Object.assign({},(existing&&existing.notes)||{},notesC);
    const answers=locked?((existing&&existing.answers)||{}):Object.assign({},(existing&&existing.answers)||{},ansC);
    if(existing&&existing.id){const p={notes,saved_at:ts};if(!locked)p.answers=answers;
      await DB.update('results',existing.id,p);Object.assign(existing,p);}
    else{const d=await DB.insert('results',{kind:'discussion',lesson_id:'__discussion__',disc_lesson:lid,uid:myUid(),
      student_id:S.me.id,student_name:S.me.name||'',answers,notes,status:'draft',saved_at:ts});
      (S.discussions=S.discussions||[]).push(d);}
    if(lab)lab.textContent='🕒 '+savedLab+'：'+fmtDT(ts);
    if(btn){btn.innerHTML='✅ '+LB({zh:'已儲存',cn:'已保存',en:'Saved',vi:'Đã lưu'});
      setTimeout(()=>{if(btn){btn.innerHTML=face;btn.disabled=false;}},1800);}
    toast(LB({zh:'✓ 進度已存起來了',cn:'✓ 进度已保存',en:'✓ Progress saved',vi:'✓ Đã lưu tiến độ'}));
  }catch(e){
    if(btn){btn.innerHTML='⚠️ '+LB({zh:'沒存成功，再按一次',cn:'没保存成功，再按一次',en:'Not saved — tap again',vi:'Chưa lưu — bấm lại'});btn.disabled=false;}
  }
};
H.gpracDraft=(lid)=>{if(S.preview)return;clearTimeout(H._gpT);H._gpT=setTimeout(async()=>{
  const existing=gpracDocOf(lid);if(existing&&(existing.status==='submitted'||existing.status==='reviewed'))return;
  const pool=questionsOf(lid).filter(q=>q.bank!=='hw'&&q.type!=='note');if(!pool.length)return;
  const newAns={};pool.forEach(q=>{let r;try{r=readResp(q);}catch(_){return;}if(r==null)return;
    if(typeof r==='string'){if(r.trim()!=='')newAns[q.id]=r;return;}
    if(Array.isArray(r)){const has=r.some(x=>x&&((typeof x==='string'&&x.trim()!=='')||(x&&x.t!=null&&String(x.t).trim()!=='')||(x&&Array.isArray(x.s)&&x.s.length)));if(has)newAns[q.id]=r;return;}
    newAns[q.id]=r;});
  if(!Object.keys(newAns).length)return;
  try{const u=myUid();const answers=Object.assign({},(existing&&existing.answers)||{},newAns);
    const payload={kind:'gprac',lesson_id:'__gprac__',gprac_lesson:lid,uid:u,student_id:S.me.id,student_name:S.me.name||'',answers,status:'draft',saved_at:now()};
    if(existing&&existing.id){await DB.update('results',existing.id,payload);Object.assign(existing,payload);}
    else{const d=await DB.insert('results',payload);(S.gpracs=S.gpracs||[]).push(d);}
  }catch(e){}
},1400);};
/* ===== 上課前通知：產生行事曆檔（.ics，每週固定課＋課前30分鐘提醒） ===== */
function icsPad(n){return String(n).padStart(2,'0');}
function icsLoc(d){return d.getFullYear()+icsPad(d.getMonth()+1)+icsPad(d.getDate())+'T'+icsPad(d.getHours())+icsPad(d.getMinutes())+'00';}
function icsUTC(d){return d.getUTCFullYear()+icsPad(d.getUTCMonth()+1)+icsPad(d.getUTCDate())+'T'+icsPad(d.getUTCHours())+icsPad(d.getUTCMinutes())+icsPad(d.getUTCSeconds())+'Z';}
function icsEsc(s){return String(s==null?'':s).replace(/\\/g,'\\\\').replace(/[,;]/g,m=>'\\'+m).replace(/\r?\n/g,'\\n');}
function icsNextDate(dIdx,hm){const jsDow=(((dIdx|0)+1)%7);const p=String(hm||'0:0').split(':');const H=parseInt(p[0],10)||0,M=parseInt(p[1],10)||0;const now=new Date();const r=new Date(now.getFullYear(),now.getMonth(),now.getDate(),H,M,0,0);let add=(jsDow-r.getDay()+7)%7;if(add===0&&r.getTime()<=now.getTime())add=7;r.setDate(r.getDate()+add);return r;}
function buildClassICS(events){const L=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//QNA Huayu//Class//ZH','CALSCALE:GREGORIAN','METHOD:PUBLISH'];const stamp=icsUTC(new Date());let u=0;
  events.forEach(ev=>{(ev.schedule||[]).forEach(slot=>{if(!slot||!slot.s)return;const start=icsNextDate(slot.d!=null?slot.d:0,slot.s);let end=new Date(start);if(slot.e){const ep=String(slot.e).split(':');end.setHours(parseInt(ep[0],10)||0,parseInt(ep[1],10)||0,0,0);}if(end<=start)end=new Date(start.getTime()+3600000);
    L.push('BEGIN:VEVENT','UID:qna-'+Date.now()+'-'+(u++)+'@huayu','DTSTAMP:'+stamp,'DTSTART:'+icsLoc(start),'DTEND:'+icsLoc(end),'RRULE:FREQ=WEEKLY','SUMMARY:'+icsEsc(ev.title||'中文課'));
    if(ev.meet){L.push('LOCATION:'+icsEsc(ev.meet),'DESCRIPTION:'+icsEsc('線上教室：'+ev.meet));}
    L.push('BEGIN:VALARM','ACTION:DISPLAY','DESCRIPTION:'+icsEsc((ev.title||'中文課')+'快開始了'),'TRIGGER:-PT30M','END:VALARM','END:VEVENT');});});
  L.push('END:VCALENDAR');return L.join('\r\n');}
function downloadICS(fn,text){try{const b=new Blob([text],{type:'text/calendar;charset=utf-8'});const url=URL.createObjectURL(b);const a=document.createElement('a');a.href=url;a.download=fn;document.body.appendChild(a);a.click();setTimeout(()=>{a.remove();URL.revokeObjectURL(url);},800);}catch(e){toast(LT({zh:'產生日曆檔失敗',cn:'产生日历档失败',en:'Could not create the calendar file',vi:'Không tạo được tệp lịch'}));}}
H.addCal=()=>{const sch=Array.isArray(S.me&&S.me.schedule)?S.me.schedule.filter(r=>r&&r.s):[];if(!sch.length){toast(LT({zh:'老師還沒設定你的上課時段',cn:'老师还没设定你的上课时段',en:'Your teacher has not set your lesson times yet',vi:'Giáo viên chưa đặt lịch học cho bạn'}));return;}downloadICS('中文課.ics',buildClassICS([{title:'中文課',schedule:sch,meet:(S.me&&S.me.meet_url)||''}]));toast(LT({zh:'已下載日曆檔，打開它就能加入並開啟課前提醒',cn:'已下载日历档，打开它就能加入并开启课前提醒',en:'Calendar file downloaded — open it to add your lessons and turn on reminders',vi:'Đã tải tệp lịch — mở tệp để thêm vào lịch và bật nhắc trước giờ học'}));};
H.upMine=async()=>{try{const uid=(S.me&&S.me.uid)||(window.firebase&&firebase.auth&&firebase.auth().currentUser&&firebase.auth().currentUser.uid)||'';const fs=await DB.listWhere('uploads','uid',uid);fs.sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));S.myUp=fs.map(f=>({id:f.id,area_id:f.area_id,filename:f.filename,lesson_title:f.lesson_title||'',created_at:f.created_at}));renderSection();}catch(e){toast(LT({zh:'載入失敗',cn:'载入失败',en:'Failed to load',vi:'Lỗi tải'}));}};
function _upB64(file){return new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>{res(String(r.result).split(',')[1]||'');};r.onerror=rej;r.readAsDataURL(file);});}
async function _upShrink(file){
  if(!/^image\//i.test(file.type||''))return {b64:await _upB64(file),mime:file.type||'application/octet-stream',name:file.name||'file',size:file.size||0};
  const url=URL.createObjectURL(file);
  const img=await new Promise((res,rej)=>{const i=new Image();i.onload=()=>res(i);i.onerror=rej;i.src=url;});
  let dim=1600,q=0.8,b64='';
  for(let k=0;k<4;k++){const sc=Math.min(1,dim/Math.max(img.width||1,img.height||1));const c=document.createElement('canvas');c.width=Math.max(1,Math.round(img.width*sc));c.height=Math.max(1,Math.round(img.height*sc));c.getContext('2d').drawImage(img,0,0,c.width,c.height);b64=c.toDataURL('image/jpeg',q).split(',')[1];if(b64.length<880000)break;dim=Math.round(dim*0.75);q=Math.max(0.5,q-0.1);}
  URL.revokeObjectURL(url);
  return {b64:b64,mime:'image/jpeg',name:String(file.name||'photo').replace(/\.[^.]+$/,'')+'.jpg',size:Math.round(b64.length*3/4)};
}
H.upPick=(inp,areaId,areaName)=>{
  const fs=[...((inp&&inp.files)||[])];if(inp)inp.value='';
  if(!fs.length)return;
  const MAXB=25*1024*1024;const ok=[],big=[];
  fs.forEach(f=>{(f.size>MAXB?big:ok).push(f);});
  if(big.length)toast(LT({zh:'這些檔案超過 25MB，沒有加入：',cn:'这些档案超过 25MB，没有加入：',en:'Over 25MB, skipped: ',vi:'Quá 25MB, đã bỏ qua: '})+big.map(f=>f.name).join('、'));
  if(!ok.length)return;
  UPQ[areaId]=(UPQ[areaId]||[]).concat(ok);
  UPN[areaId]=areaName||UPN[areaId]||'';
  renderSection();
};
H.upDrop=(key)=>{const p=String(key).split('::');const aid=p[0],i=Number(p[1]);
  if(!UPQ[aid])return;UPQ[aid].splice(i,1);if(!UPQ[aid].length)delete UPQ[aid];renderSection();};
H.upSend=async(areaId)=>{
  const q=(UPQ[areaId]||[]).slice();if(!q.length)return;
  const areaName=UPN[areaId]||'';
  const btn=document.querySelector('[data-act="upSend"][data-id="'+areaId+'"]');
  const st=document.getElementById('up-st-'+areaId);
  const sel=document.getElementById('upl-les-'+areaId);
  const _lid=(sel&&sel.value)||'';const _l=_lid?S.lessons.find(x=>x.id===_lid):null;
  const uid=(S.me&&S.me.uid)||(window.firebase&&firebase.auth&&firebase.auth().currentUser&&firebase.auth().currentUser.uid)||'';
  if(btn){btn.disabled=true;}
  let done=0,fail=0;
  for(let i=0;i<q.length;i++){
    const file=q[i];
    if(btn)btn.textContent=LT({zh:'送出中…',cn:'送出中…',en:'Sending…',vi:'Đang gửi…'})+' '+(i+1)+' / '+q.length;
    if(st)st.textContent=file.name;
    try{
      let rec=null;
      if(window.firebase&&firebase.storage&&uid){
        try{
          const safe=String(file.name||'file').replace(/[\\/:*?"<>|#%]+/g,'_').slice(-80)||'file';
          const ref=firebase.storage().ref('uploads/'+uid+'/'+Date.now()+'_'+i+'_'+safe);
          await ref.put(file);
          const url=await ref.getDownloadURL();
          rec={filename:file.name||safe,mime:file.type||'application/octet-stream',size:file.size||0,data:'',url:url,path:ref.fullPath};
        }catch(err){rec=null;}
      }
      if(!rec){const r=await _upShrink(file);
        if(!r.b64||r.b64.length>930000){fail++;continue;}
        rec={filename:r.name,mime:r.mime,size:r.size,data:r.b64};}
      const row=await DB.insert('uploads',Object.assign({uid:uid,student_id:(S.me&&S.me.id)||'',area_id:areaId,area_name:areaName,lesson_id:_lid,lesson_title:(_l&&_l.title)||''},rec));
      if(!S.myUp)S.myUp=[];
      S.myUp.unshift({id:row.id,area_id:areaId,filename:rec.filename,lesson_title:(_l&&_l.title)||'',created_at:row.created_at});
      done++;
    }catch(e){fail++;}
  }
  delete UPQ[areaId];
  if(done)toast('✅ '+LT({zh:'已送出給老師',cn:'已送出给老师',en:'Sent to your teacher',vi:'Đã nộp cho giáo viên'})+'（'+done+'）'+(fail?('，'+LT({zh:'失敗',cn:'失败',en:'failed',vi:'lỗi'})+' '+fail):''));
  else toast(LT({zh:'送出失敗，請再試一次',cn:'送出失败，请再试一次',en:'Send failed — please try again',vi:'Gửi thất bại — vui lòng thử lại'}));
  renderSection();
};
H.vocabLesson=(id)=>{S.vocabLesson=id||'';S.flashIdx=0;SHADOW=null;renderCards();};
H.vocabSentence=()=>{const lid=sentLessonId();if(!lid){toast(t('sentPickLesson'));return;}
  const lesson=S.lessons.find(x=>x.id===lid);if(!lesson){toast(t('sentEmpty'));return;}
  const seen=new Set(),words=[];lessonVocab(lesson).forEach(v=>{if(v.front&&!seen.has(v.front)){seen.add(v.front);words.push(v);}});
  if(!words.length){toast(t('sentEmpty'));return;}
  const doc=sentDocOf(lid),vals={};if(doc&&doc.items)doc.items.forEach(it=>{vals[it.word]=it.sentence;});
  S.sent={lessonId:lid,words,vals,doc};$('#screen').dataset.mode='practice';window.scrollTo(0,0);renderSentence();};
H.sentSubmit=async()=>{if(S.preview){if(S.tryMode)toast(LT({zh:'試做：正式使用時，造句會送去給老師批改（現在不會存）',cn:'试做：正式使用时，造句会送去给老师批改（现在不会存）',en:'Demo mode: in real use your sentences are sent to your teacher to correct (nothing is saved now)',vi:'Chế độ thử: khi dùng thật, câu bạn đặt sẽ gửi cho giáo viên chấm (bây giờ chưa lưu)'}));return;}const dd=S.sent;if(!dd)return;
  const items=[...document.querySelectorAll('.sent-inp')].map(el=>({word:el.dataset.w,sentence:(el.value||'').trim()}));
  if(!items.some(it=>it.sentence)){toast(t('sentEmpty'));return;}
  const btn=document.querySelector('[data-act="sentSubmit"]');if(btn){btn.disabled=true;btn.textContent=t('sentSaving');}
  try{const u=myUid();const existing=sentDocOf(dd.lessonId);
    const payload={kind:'sentence',lesson_id:'__sentence__',sent_lesson:dd.lessonId,uid:u,student_id:S.me.id,student_name:S.me.name||'',items,status:'submitted',submitted_at:now()};
    if(existing&&existing.id){await DB.update('results',existing.id,Object.assign({},payload,{feedback:existing.feedback||{},overall:existing.overall||''}));}
    else{await DB.insert('results',payload);}
    const rAll=u?await DB.listWhere('results','uid',u):(await DB.list('results')).filter(x=>x.student_id===S.me.id);
    splitResults(rAll);
    dd.doc=sentDocOf(dd.lessonId);dd.vals={};items.forEach(it=>{dd.vals[it.word]=it.sentence;});
    bumpActivity(1);toast(t('sentSaved'));renderSentence();
  }catch(e){toast(e.message);if(btn){btn.disabled=false;btn.textContent=t('sentSubmit');}}};
H.vocabQuiz=()=>{const qs=genVocabQuiz();if(!qs.length){toast(t('noCards'));return;}S.practiceSet={mode:'vocab',lesson:null,questions:qs,title:'🎯 '+t('vqTitle')};S.graded=false;responses={};SHUF={};GRADE=null;$('#screen').dataset.mode='practice';window.scrollTo(0,0);renderPractice();};
H.vocabMatch=()=>{const qs=genVocabMatch();if(!qs.length){toast(t('noCards'));return;}S.practiceSet={mode:'vocab',lesson:null,questions:qs,title:'🔗 '+t('vmTitle')};S.graded=false;responses={};SHUF={};GRADE=null;$('#screen').dataset.mode='practice';window.scrollTo(0,0);renderPractice();};

let LOGIN_TRIED=false;
let REGING=false;/* MEMFIX_V1259 */
/* LOGINSAFE_V1346 Quinn：「按登入完全沒反應」。
   舊版有三個地方會「無聲失敗」：
   ① 這是 async 函式，而按鈕分派器是 fn(id,el) 沒有 try/catch——
      async 丟出的例外會變成「未處理的 Promise 拒絕」，不會跳任何東西，畫面完全不動。
   ② $('#g-err')、$('#li-email') 任何一個抓不到就在這裡丟例外，連訊息都來不及顯示。
   ③ signInWithEmailAndPassword 如果既不成功也不失敗（網路斷、Firebase 連不上），
      就永遠停在那裡，使用者只看到什麼都沒發生。
   ④ 而且不管什麼原因都寫「帳號或密碼不正確」，網路問題會被誤導成密碼錯。
   改成：任何情況都一定給回應，並且把真正的原因講出來。 */
H.doLogin=async()=>{
  const show=(msg)=>{
    try{const e=document.getElementById('g-err');
      if(e){e.textContent=msg;return;}}catch(_){}
    try{if(msg)alert(msg);}catch(_){}
  };
  const T=(k,fallback)=>{try{const v=t(k);return v||fallback;}catch(_){return fallback;}};
  let email='',pw='';
  try{
    const ei=document.getElementById('li-email'),pi=document.getElementById('li-pw');
    if(!ei||!pi){show('登入欄位沒有正確載入，請按 Ctrl+Shift+R（Mac：Cmd+Shift+R）重新整理');return;}
    email=String(ei.value||'').trim();pw=String(pi.value||'');
  }catch(e){show('讀不到輸入的內容：'+((e&&e.message)||e));return;}
  if(!email||!pw){show(T('errFill','請完整填寫'));return;}
  const btn=document.querySelector('#gate [data-act="doLogin"]');
  const label=btn?btn.textContent:'';
  show('');/* LOGMSG_V2269 Quinn：「爲什麼這裡變成這樣了？」——「登入中…」不再用一個像輸入框的方框顯示，只寫在登入按鈕上，等畫面換過去 */
  if(btn){btn.disabled=true;btn.textContent='登入中…';}
  LOGIN_TRIED=true;
  let _ok=false;
  try{
    if(typeof firebase==='undefined'||!firebase.auth)
      throw {code:'app/no-firebase'};
    await Promise.race([
      firebase.auth().signInWithEmailAndPassword(email,pw),
      new Promise((_,rej)=>setTimeout(()=>rej({code:'app/timeout'}),20000))
    ]);
    _ok=true;setTimeout(()=>{if(btn&&btn.disabled){btn.disabled=false;if(label)btn.textContent=label;}},15000);/* 成功之後交給 onAuthStateChanged；按鈕留著「登入中…」等畫面換掉 */
  }catch(e){
    const c=String((e&&e.code)||'');
    if(c==='app/timeout')
      show('連線逾時（20 秒沒有回應）。請檢查網路，或換個網路再試一次。');
    else if(c==='app/no-firebase')
      show('登入元件沒有載入成功，請重新整理頁面；如果一直這樣，可能是網路擋住了連線。');
    else if(/wrong-password|user-not-found|invalid-credential|invalid-email|missing-password/.test(c))
      show(T('errLogin','帳號或密碼不正確'));
    else if(/network-request-failed/.test(c))
      show('連不上網路，請確認網路後再試一次。');
    else if(/too-many-requests/.test(c))
      show('嘗試太多次被暫時擋住了，請等幾分鐘再試，或用「忘記密碼」重設。');
    else
      show(T('errLogin','帳號或密碼不正確')+'（'+(c||((e&&e.message)||'不明原因'))+'）');
  }finally{
    if(btn&&!_ok){btn.disabled=false;if(label)btn.textContent=label;}
  }
};
/* OCREG_V1258 免費註冊：開一個登入帳號，再建一份會員資料（members）。
   會員跟老師的正式學生完全分開，不會出現在學生名冊裡。 */
/* MEMFIX_V1259 註冊的時候 createUser 會馬上觸發 onAuthStateChanged，
   那邊查不到會員資料就先跳「帳號尚未開通」，把畫面搶走。
   REGING 開著的時候那邊先不要動，等這裡把會員資料建好再自己進去。 */
H.doReg=async()=>{
  const nm=($('#rg-name').value||'').trim();
  const email=($('#rg-email').value||'').trim();
  const pw=$('#rg-pw').value||'';
  const err=$('#g-err');
  if(!nm||!email||!pw){err.textContent=t('errFill');return;}
  if(pw.length<6){err.textContent=LT({zh:'密碼至少 6 碼',cn:'密码至少 6 位',en:'Password needs at least 6 characters',vi:'Mật khẩu cần ít nhất 6 ký tự'});return;}
  err.textContent='';
  const btn=document.querySelector('[data-act="doReg"]');
  if(btn){btn.disabled=true;btn.dataset.tx=btn.textContent;btn.textContent='…';}
  if(!S.regOn){err.textContent=LT({zh:'目前不開放自行註冊，請聯絡老師。',cn:'目前不开放自行注册，请联系老师。',en:'Sign-up is closed. Please contact your teacher.',vi:'Hiện chưa mở đăng ký. Vui lòng liên hệ giáo viên.'});if(btn){btn.disabled=false;btn.textContent=btn.dataset.tx||btn.textContent;}return;}
  REGING=true;LOGIN_TRIED=true;
  try{
    const cred=await firebase.auth().createUserWithEmailAndPassword(email,pw);
    const u=(cred&&cred.user&&cred.user.uid)||((firebase.auth().currentUser||{}).uid);
    const doc=await DB.insert('members',{uid:u,name:nm,email:email,lang:(S.lang||'zh'),
      created_at:now(),last_seen:now()});
    REGING=false;
    await enterMember(doc);
  }catch(e){
    REGING=false;
    if(btn){btn.disabled=false;if(btn.dataset.tx)btn.textContent=btn.dataset.tx;}
    const c=String((e&&e.code)||'');
    err.innerHTML=(c==='auth/email-already-in-use')
      ?esc(LT({zh:'這個 Email 已經註冊過了，直接登入就好',cn:'这个 Email 已经注册过了，直接登录就好',
           en:'This email is already registered — just log in',vi:'Email này đã đăng ký rồi — bạn đăng nhập luôn nhé'}))
      :(isDeniedErr(e)?deniedMsg():esc((e&&e.message)||String(e)));}
};
/* MEMFIX_V1259 資料庫規則還沒更新的時候，錯誤訊息要看得懂 */
function isDeniedErr(e){const c=String((e&&e.code)||'')+' '+String((e&&e.message)||'');
  return /permission|insufficient|denied/i.test(c);}
function deniedMsg(){return esc(LT({
  zh:'資料庫的權限還沒開放給會員（members），請老師先到 Firebase 更新規則。',
  cn:'数据库的权限还没开放给会员（members），请老师先到 Firebase 更新规则。',
  en:'The database is not open for members yet — the teacher needs to publish the new Firestore rules.',
  vi:'Cơ sở dữ liệu chưa mở cho hội viên — giáo viên cần cập nhật quy tắc Firestore.'}));}
/* 帳號已經建好（Firebase Auth 有了），但會員資料那一筆沒建成功時，補建一筆 */
H.memFix=async()=>{
  const u=firebase.auth().currentUser;if(!u)return;
  const err=$('#g-err');if(err)err.textContent='';
  const btn=document.querySelector('[data-act="memFix"]');
  if(btn){btn.disabled=true;btn.textContent='…';}
  try{
    const ms=await DB.listWhere('members','uid',u.uid);
    const ex=(ms||[]).filter(x=>x&&!x.deleted_at)[0];
    if(ex){S.gateFix=false;await enterMember(ex);return;}
    const nm=String(u.displayName||(u.email||'').split('@')[0]||'').trim();
    const doc=await DB.insert('members',{uid:u.uid,name:nm,email:u.email||'',
      lang:(S.lang||'zh'),created_at:now(),last_seen:now()});
    S.gateFix=false;
    await enterMember(doc);
  }catch(e){
    if(btn){btn.disabled=false;btn.textContent=LT({zh:'建立我的線上課會員資料',cn:'创建我的在线课会员资料',en:'Create my member profile',vi:'Tạo hồ sơ hội viên'});}
    if(err)err.innerHTML=isDeniedErr(e)?deniedMsg():esc((e&&e.message)||String(e));}
};
H.doReset=async()=>{const email=$('#rs-email').value.trim();if(!email){$('#g-err').textContent=t('errFill');return;}
  try{await firebase.auth().sendPasswordResetEmail(email);toast(t('resetSent'));S.authTab='login';renderGate();}
  catch(e){$('#g-err').textContent=t('errNoUser');}};

H.openLesson=(id)=>{const l=S.lessons.find(x=>x.id===id);S.practiceSet={mode:'lesson',lessonId:id,lesson:l,questions:questionsOf(id),title:lesTitle(l)};
  S.graded=false;S.ansReview=false;responses={};SHUF={};GRADE=null;$('#screen').dataset.mode='practice';window.scrollTo(0,0);renderPractice();};

/* LQP_V688 題庫練習（老師從「即時比賽」的題庫指派出來的）。
   一題一題作答，最後自己對答案，成績直接存回去；老師那邊不用再批改。 */
var LQP=null;
function lqpMine(){return (S.lqassigns||[]).filter(a=>a&&assignedToMe(a))
  .sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));}
function lqpDoc(id){return (S.lqps||[]).find(x=>x&&x.lqp_id===id)||null;}
function lqpL(z,c,e,v){return LT({zh:z,cn:c,en:e,vi:v});}
function lqpCardHtml(){
  const as=lqpMine();if(!as.length)return '';
  return '<div class="lesson-label" style="margin-top:6px">🎯 '+esc(lqpL('題庫練習','题库练习','Practice sets','Bài luyện tập'))+'</div>'
    +'<div class="quiz-list">'+as.map(a=>{
      const doc=lqpDoc(a.id);const done=!!doc;const di=done?null:dueInfo(a.due_date);
      const n=(a.questions||[]).length;
      const sub=n+' '+lqpL('題','题','questions','câu')+(a.due_date&&!done?('　📅 '+esc(a.due_date)):'');
      const right=done
        ? ('<span class="badge badge-ok">'+(doc.score||0)+'/'+(doc.total||0)+'</span>')
        : (di?('<span class="badge '+di.cls+'">'+esc(di.label)+'</span>')
             :('<span class="badge badge-soon">'+esc(lqpL('還沒做','还没做','Not done','Chưa làm'))+'</span>'));
      return '<div class="quiz-card'+(done&&!a.retry?' done':'')+'" data-act="startLqp" data-id="'+esc(a.id)+'">'
        +'<span class="quiz-ic">🎯</span><div style="flex:1;min-width:0"><b>'+esc(a.title||'')+'</b>'
        +'<div class="muted" style="font-size:12px">'+sub+(done&&a.retry?('　🔁 '+esc(lqpL('可以再做一次','可以再做一次','Can retry','Có thể làm lại'))):'')+'</div></div>'
        +right+'</div>';}).join('')+'</div>';}
H.startLqp=(id)=>{const a=(S.lqassigns||[]).find(x=>x&&x.id===id);if(!a)return;
  const qs=(a.questions||[]).filter(q=>q&&String(q.t||'').trim());
  if(!qs.length){toast(t('noCards'));return;}
  const doc=lqpDoc(a.id);
  if(doc&&!a.retry){
    LQP={a:a,qs:qs,idx:0,picks:qs.map((q,i)=>{const x=(doc.answers||[])[i];return (x&&x.pick!=null)?Number(x.pick):null;}),done:true,doc:doc,locked:true};
  }else if(doc){
    LQP={a:a,qs:qs,idx:0,picks:qs.map((q,i)=>{const x=(doc.answers||[])[i];return (x&&x.pick!=null)?Number(x.pick):null;}),done:true,doc:doc,locked:false};
  }else{
    LQP={a:a,qs:qs,idx:0,picks:qs.map(()=>null),done:false,doc:null,locked:false};}
  document.getElementById('screen').dataset.mode='lqp';window.scrollTo(0,0);renderLqp();};
H.lqpExit=()=>{LQP=null;document.getElementById('screen').dataset.mode='';S.section='work';window.scrollTo(0,0);renderSection();};
H.lqpPick=(k)=>{if(!LQP||LQP.done)return;const p=String(k).split(':');
  const i=Number(p[0]),j=Number(p[1]);if(isNaN(i)||isNaN(j))return;
  LQP.picks[i]=j;
  if(i<LQP.qs.length-1){setTimeout(function(){if(LQP&&!LQP.done){LQP.idx=i+1;renderLqp();}},180);}
  renderLqp();};
H.lqpGo=(d)=>{if(!LQP||LQP.done)return;const n=LQP.idx+Number(d);
  if(n<0||n>LQP.qs.length)return;LQP.idx=n;window.scrollTo(0,0);renderLqp();};
H.lqpJump=(i)=>{if(!LQP||LQP.done)return;LQP.idx=Number(i);window.scrollTo(0,0);renderLqp();};
H.lqpRetry=()=>{if(!LQP)return;if(LQP.locked)return;
  LQP.picks=LQP.qs.map(()=>null);LQP.idx=0;LQP.done=false;window.scrollTo(0,0);renderLqp();};
H.lqpSubmit=async(_x,b)=>{if(!LQP)return;
  const a=LQP.a,qs=LQP.qs;
  const answers=qs.map((q,i)=>{const p=LQP.picks[i];
    return {n:q.n||(i+1),pick:(p==null?null:Number(p)),ok:(p!=null&&Number(p)===Number(q.correct||0))};});
  const score=answers.filter(x=>x.ok).length,total=qs.length;
  LQP.done=true;LQP.score=score;LQP.total=total;LQP.answers=answers;
  window.scrollTo(0,0);renderLqp();
  if(S.preview)return;
  try{const u=myUid();const existing=lqpDoc(a.id);
    const payload={kind:'lqp',lesson_id:'__lqp__',lqp_id:a.id,uid:u,student_id:S.me.id,student_name:S.me.name||'',
      answers:answers,score:score,total:total,submitted_at:now(),completed_at:now()};
    if(existing&&existing.id)await DB.update('results',existing.id,payload);else await DB.insert('results',payload);
    try{const wrong=answers.map((x,i)=>({x:x,i:i})).filter(o=>o.x.ok===false&&o.x.pick!=null)
        .map(o=>{const q=qs[o.i];return {k:'lqp:'+a.id+':'+(o.i+1),src:'quiz',title:(a.title||'題庫練習'),
          q:String(q.t||''),a:String((q.opts||[])[o.x.pick]||''),c:String((q.opts||[])[q.correct||0]||''),lid:a.id};});
      if(wrong.length)await mistAdd(wrong);}catch(e){}
    const rAll=u?await DB.listWhere('results','uid',u):(await DB.list('results')).filter(x=>x.student_id===S.me.id);
    splitResults(rAll);
  }catch(e){toast((e&&e.message)||'存不起來，等一下再試一次');}};
function lqpBar(){
  const n=LQP.qs.length,ans=LQP.picks.filter(x=>x!=null).length;
  return '<div class="lqp-top"><button class="btn btn-sm btn-ghost" data-act="lqpExit">'+esc(t('back'))+'</button>'
    +'<b>'+esc(LQP.a.title||'')+'</b>'
    +'<span class="muted">'+ans+'／'+n+'</span></div>'
    +'<div class="lqp-prog"><span style="width:'+Math.round(ans*100/(n||1))+'%"></span></div>';}
function renderLqp(){
  const sc=document.getElementById('screen');if(!LQP){sc.dataset.mode='';renderSection();return;}
  const qs=LQP.qs,AB=['A','B','C','D','E','F'];
  if(LQP.done){
    const ans=LQP.answers||((LQP.doc&&LQP.doc.answers)||qs.map((q,i)=>{const p=LQP.picks[i];
      return {pick:(p==null?null:Number(p)),ok:(p!=null&&Number(p)===Number(q.correct||0))};}));
    const score=(LQP.score!=null?LQP.score:(LQP.doc?LQP.doc.score:0))||0;
    const total=(LQP.total!=null?LQP.total:(LQP.doc?LQP.doc.total:qs.length))||qs.length;
    const pct=total?Math.round(score*100/total):0;
    const face=pct>=90?'🏆':(pct>=70?'🎉':(pct>=50?'💪':'📖'));
    const word=pct>=90?lqpL('太厲害了！','太厉害了！','Excellent!','Tuyệt vời!')
      :(pct>=70?lqpL('做得很好！','做得很好！','Well done!','Làm tốt lắm!')
      :(pct>=50?lqpL('再加油一點點','再加油一点点','Almost there','Cố lên nhé')
      :lqpL('沒關係，錯的再看一次','没关系，错的再看一次','It’s okay — review the ones you missed','Không sao, xem lại các câu sai nhé')));
    const rows=qs.map((q,i)=>{
      const x=ans[i]||{};const ok=!!x.ok;
      const mine=(x.pick==null)?lqpL('（沒作答）','（没作答）','(no answer)','(chưa trả lời)'):String((q.opts||[])[x.pick]||'');
      const sol=String((q.opts||[])[q.correct||0]||'');
      return '<div class="lqp-rv'+(ok?' ok':'')+'"><span class="n">'+(ok?'✓':'✕')+'</span>'
        +'<div class="b"><div class="q">'+(i+1)+'. '+esc(q.t||'')+'</div>'
        +'<div class="a">'+esc(lqpL('你的答案','你的答案','Your answer','Bạn chọn'))+'：'+esc(mine)+'</div>'
        +(ok?'':'<div class="c">'+esc(lqpL('正確答案','正确答案','Correct','Đáp án'))+'：'+esc(sol)+'</div>')
        +'</div></div>';}).join('');
    sc.innerHTML='<button class="btn btn-sm btn-ghost" data-act="lqpExit">'+esc(t('back'))+'</button>'
      +'<div class="card lqp-done"><div class="f">'+face+'</div>'
      +'<h3>'+esc(LQP.a.title||'')+'</h3>'
      +'<div class="sc">'+score+' <small>/ '+total+'</small></div>'
      +'<div class="wd">'+esc(word)+'</div>'
      +((!LQP.locked)?'<button class="btn btn-primary" style="margin-top:14px" data-act="lqpRetry">🔁 '+esc(lqpL('再做一次','再做一次','Try again','Làm lại'))+'</button>':'')
      +'<button class="btn" style="margin-top:14px;margin-left:8px" data-act="lqpExit">'+esc(lqpL('回作業頁','回作业页','Back','Quay lại'))+'</button>'
      +'</div>'
      +'<div class="lesson-label" style="margin-top:14px">📋 '+esc(lqpL('每一題','每一题','Review','Từng câu'))+'</div>'
      +'<div class="card" style="padding:6px 12px">'+rows+'</div>';
    return;}
  if(LQP.idx>=qs.length){
    const miss=[];LQP.picks.forEach((p,i)=>{if(p==null)miss.push(i);});
    sc.innerHTML=lqpBar()
      +'<div class="card" style="text-align:center;padding:26px 18px">'
      +'<div style="font-size:40px">📝</div>'
      +'<h3 style="margin:10px 0 4px">'+esc(lqpL('都做完了，要送出嗎？','都做完了，要送出吗？','All done — submit?','Xong rồi, nộp nhé?'))+'</h3>'
      +(miss.length
        ?('<div class="hint" style="color:#6D28D9">'+esc(lqpL('還有 '+miss.length+' 題沒作答','还有 '+miss.length+' 题没作答',miss.length+' unanswered','Còn '+miss.length+' câu chưa làm'))+'</div>'
          +'<div style="margin-top:10px;display:flex;gap:6px;flex-wrap:wrap;justify-content:center">'
          +miss.map(i=>'<button class="btn btn-sm" data-act="lqpJump" data-id="'+i+'">'+(i+1)+'</button>').join('')+'</div>')
        :('<div class="hint">'+esc(lqpL('送出之後馬上就會知道對幾題。','送出之后马上就会知道对几题。','You’ll see your score right away.','Nộp xong sẽ biết kết quả ngay.'))+'</div>'))
      +'<div style="margin-top:18px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap">'
      +'<button class="btn" data-act="lqpGo" data-id="-1">← '+esc(lqpL('回去檢查','回去检查','Go back','Xem lại'))+'</button>'
      +'<button class="btn btn-primary" style="padding:12px 26px;font-size:16px" data-act="lqpSubmit">'+esc(lqpL('送出','送出','Submit','Nộp bài'))+'</button></div></div>';
    return;}
  const i=LQP.idx,q=qs[i];
  const opts=(q.opts||[]).map((o,j)=>({o:String(o==null?'':o),j:j})).filter(x=>x.o.trim());
  sc.innerHTML=lqpBar()
    +'<div class="card lqp-q"><div class="qn">'+esc(lqpL('第 '+(i+1)+' 題','第 '+(i+1)+' 题','Question '+(i+1),'Câu '+(i+1)))+' / '+qs.length+'</div>'
    +'<div class="qt">'+esc(q.t||'').replace(/[_＿]{2,}/g,'<span class="bl">＿＿＿</span>')+'</div>'
    +'<div class="lqp-opts">'+opts.map(x=>
        '<button class="lqp-o'+(LQP.picks[i]===x.j?' on':'')+'" data-act="lqpPick" data-id="'+i+':'+x.j+'">'
        +'<span class="ab">'+AB[x.j]+'</span><span class="tx">'+esc(x.o)+'</span></button>').join('')+'</div>'
    +'<div class="lqp-nav">'
    +(i>0?'<button class="btn btn-sm" data-act="lqpGo" data-id="-1">← '+esc(lqpL('上一題','上一题','Prev','Câu trước'))+'</button>':'<span></span>')
    +'<button class="btn btn-sm btn-accent" data-act="lqpGo" data-id="1">'
    +esc(i===qs.length-1?lqpL('看結果','看结果','Finish','Xem kết quả'):lqpL('下一題','下一题','Next','Câu sau'))+' →</button></div></div>';}
H.liveExit=()=>{LQ=null;$('#screen').dataset.mode='';S.section='work';window.scrollTo(0,0);renderSection();};
H.liveHwClear=(i)=>{const cv=document.getElementById('lq-hw-'+i);if(!cv)return;
  const ctx=cv.getContext('2d');ctx.clearRect(0,0,cv.width,cv.height);cv.dataset.drawn='';};
H.liveSubmit=async()=>{
  const q=LQ;if(!q||q.busy)return;
  const msg=document.getElementById('lq-msg');
  const L=x=>wbL(x);
  if(!q.hand){q.list.forEach((it,i)=>{const el=document.getElementById('lq-in-'+i);q.vals[i]=el?el.value:'';});}
  const blank=q.hand
    ? q.list.filter((it,i)=>{const cv=document.getElementById('lq-hw-'+i);return !(cv&&cv.dataset.drawn==='1');}).length
    : q.vals.filter(v=>!String(v||'').trim()).length;
  if(blank===q.list.length){toast(L({zh:'請先作答再送出',cn:'请先作答再送出',en:'Please answer first',vi:'Hãy làm bài trước'}));return;}
  if(blank>0&&!confirm(L({zh:'還有 '+blank+' 題空白，確定要送出嗎？',cn:'还有 '+blank+' 题空白，确定要送出吗？',en:blank+' left blank — submit anyway?',vi:'Còn '+blank+' câu trống — vẫn nộp?'})))return;
  q.busy=true;if(msg)msg.textContent=L({zh:'送出中…',cn:'送出中…',en:'Submitting…',vi:'Đang nộp…'});
  try{
    if(q.hand){
      for(let i=0;i<q.list.length;i++){
        const cv=document.getElementById('lq-hw-'+i);
        if(!(cv&&cv.dataset.drawn==='1')){q.vals[i]='';continue;}
        const d=canvasDataURL(cv,900);
        q.vals[i]=d?await uploadHw(d,'live_'+q.id+'_'+i):'';
      }
    }
    const _p=/[\s，。？！；：、「」『』（）〈〉《》【】,.?!;:'"()‘’“”]/g;
    const nz=x=>{try{return (CONV.cn?CONV.cn(x):x).toLowerCase().replace(_p,'');}catch(e){return String(x||'').toLowerCase().replace(_p,'');}};
    let right=0;const log=[];
    q.list.forEach((it,i)=>{
      const val=String(q.vals[i]||'');
      if(it.manual||q.hand){log.push({q:it.qtext,k:it.kid||'',a:val,c:(it.ans||[]).join(' / '),ok:false,pend:true,hand:!!q.hand});return;}
      const ok=!!val.trim()&&(it.ans||[]).some(a=>nz(a)===nz(val));
      if(ok)right++;
      log.push({q:it.qtext,a:val,c:(it.ans||[]).join(' / '),ok:ok});
    });
    await H.saveQuizResult(q.id,right,q.list.length,log);
    bumpActivity(q.list.length);
    q.done=true;q.busy=false;renderLiveQuiz();
  }catch(e){q.busy=false;if(msg)msg.textContent='';toast((e&&e.message)||'送出失敗，請再試一次');}
};
H.mistStart=()=>{const due=mistDue();if(!due.length)return;
  MREV={list:shuffle(due.slice(),Math.random()+''),idx:0,checked:false,val:'',ok:false,right:0};
  $('#screen').dataset.mode='mist';window.scrollTo(0,0);renderMist();};
H.mistPractice=()=>{const act=mistActive();if(!act.length)return;
  MREV={list:shuffle(act.slice(),Math.random()+'').slice(0,15),idx:0,checked:false,val:'',ok:false,right:0,practice:true};
  $('#screen').dataset.mode='mist';window.scrollTo(0,0);renderMist();};
H.mistExit=()=>{MREV=null;$('#screen').dataset.mode='';S.section='wrong';window.scrollTo(0,0);renderSection();};
H.mistReveal=()=>{if(!MREV)return;MREV.checked=true;renderMist();};
H.mistCheck=async()=>{const m=MREV;if(!m||m.checked)return;
  const el=document.getElementById('mist-in');const v=el?el.value:'';
  const it=m.list[m.idx];m.val=v;m.ok=(mistNorm(v)===mistNorm(it.c))&&!!String(v).trim();
  if(m.ok)m.right++;m.checked=true;renderMist();
  if(!m.practice){try{await mistGrade(it.k,m.ok);}catch(e){}}};
H.mistNext=()=>{const m=MREV;if(!m)return;m.idx++;m.checked=false;m.val='';m.ok=false;renderMist();};
H.mistSelf=async(id)=>{const m=MREV;if(!m)return;const ok=String(id)==='1';const it=m.list[m.idx];
  if(ok)m.right++;
  if(!m.practice){try{await mistGrade(it.k,ok);}catch(e){}}
  m.idx++;m.checked=false;m.val='';m.ok=false;renderMist();};
H.openWrong=()=>{S.practiceSet={mode:'wrong',lesson:null,questions:wrongQuestions(),title:'📒 '+t('wrongTitle')};
  S.graded=false;responses={};SHUF={};GRADE=null;$('#screen').dataset.mode='practice';window.scrollTo(0,0);renderPractice();};
H.infoTab=(id)=>{const cur=(S.infoTab===id)?'':id;S.infoTab=cur;
  document.querySelectorAll('.info-chip').forEach(b=>{if(b.dataset&&b.dataset.id)b.classList.toggle('on',b.dataset.id===cur);});
  document.querySelectorAll('.info-panel').forEach(p=>p.classList.toggle('hide',p.dataset.id!==cur));};
/* ACTDO_V746 課室活動的作答：跟其他作業分開存（kind:'act'），
   所以永遠不會混進成績、也不會出現在「待批改」的數字裡。 */
H.actDraft=(lid,i)=>{if(S.preview||!S.me)return;
  clearTimeout(H._actT);H._actT=setTimeout(()=>{actSave(lid,i,'draft');},1200);};
async function actSave(lid,i,status){
  if(S.preview||!S.me)return null;
  const ta=document.getElementById('act-ta-'+lid+'-'+i);
  const text=ta?String(ta.value||''):'';
  const ex=actDocOf(lid,i);
  const st=document.getElementById('act-st-'+lid+'-'+i);
  try{
    if(ex){const patch={text:text,updated_at:now()};
      if(status==='submitted'){patch.status='submitted';patch.submitted_at=now();}
      await DB.update('results',ex.id,patch);Object.assign(ex,patch);}
    else{const doc=await DB.insert('results',{kind:'act',act_lesson:lid,act_index:Number(i),
        text:text,status:status||'draft',uid:myUid(),student_id:S.me.id,
        submitted_at:(status==='submitted'?now():''),updated_at:now()});
      (S.acts=S.acts||[]).push(doc);}
    if(st)st.textContent=(status==='submitted')?('✓ '+LT({zh:'已送給老師看',cn:'已送给老师看',en:'Sent to teacher',vi:'Đã gửi cho giáo viên'}))
      :('✓ '+LT({zh:'已自動存好',cn:'已自动存好',en:'Saved',vi:'Đã lưu'}));
    return true;
  }catch(e){if(st)st.textContent='⚠ '+LT({zh:'存不起來，等一下再試',cn:'存不起来，等一下再试',en:'Save failed',vi:'Lưu không được'});return null;}
}
H.actSubmit=async(key)=>{
  const p=String(key).split('::');
  if(S.preview){if(S.tryMode)toast(LT({zh:'試做：正式使用時會送給老師看（現在不會存）',cn:'试做：正式使用时会送给老师看（现在不会存）',en:'Demo mode: in real use this is sent to your teacher (nothing is saved now)',vi:'Chế độ thử: khi dùng thật sẽ gửi cho giáo viên xem (bây giờ chưa lưu)'}));return;}
  const ta=document.getElementById('act-ta-'+p[0]+'-'+p[1]);
  if(!ta||!String(ta.value||'').trim())return toast(LT({zh:'先寫點東西再送 🙂',cn:'先写点东西再送 🙂',en:'Write something first 🙂',vi:'Viết gì đó trước nhé 🙂'}));
  const ok=await actSave(p[0],p[1],'submitted');
  if(ok)toast(LT({zh:'已送給老師看，謝謝你 ♡',cn:'已送给老师看，谢谢你 ♡',en:'Sent to your teacher ♡',vi:'Đã gửi cho giáo viên ♡'}));
};
H.pvNoop=()=>{};
H.backCourse=()=>{S.openLesson=null;window.scrollTo(0,0);renderSection();};
H.openCourse=(cid)=>{S.courseId=cid;S.cTab='mod';S.openLesson=null;S.section='content';S.practiceSet=null;$('#screen').dataset.mode='';window.scrollTo(0,0);renderSection();};
/* HOME_V802 首頁的公告點下去，直接跳到課程頁的「公告」分頁 */
H.goAnn=(cid)=>{if(cid)S.courseId=cid;S.cTab='ann';S.openLesson=null;S.section='content';
  S.practiceSet=null;$('#screen').dataset.mode='';window.scrollTo(0,0);renderSection();};
H.cTab=(k)=>{S.cTab=k;S.openLesson=null;window.scrollTo(0,0);renderSection();};
H.modTog=(id)=>{S.modOpen=S.modOpen||{};S.modOpen[id]=(S.modOpen[id]===false);
  const el=document.querySelector('.mod[data-mid="'+id+'"]');if(el)el.classList.toggle('closed',S.modOpen[id]===false);};
H.openLessonView=(id)=>{S.openLesson=id;S.section='content';window.scrollTo(0,0);renderSection();};
H.lessonCards=(id)=>{S.section='cards';S.vocabLesson=id||'';S.flashIdx=0;S.flashFlip=false;SHADOW=null;S.practiceSet=null;$('#screen').dataset.mode='';window.scrollTo(0,0);renderSection();};
H.lessonWrong=(id)=>{const l=S.lessons.find(x=>x.id===id);const qs=wrongQuestions().filter(q=>q.lesson_id===id);if(!qs.length)return;
  S.practiceSet={mode:'wrong',lesson:null,questions:qs,title:'📒 '+t('wrongTitle')+'｜'+((l&&''+(l.title||''))||'')};
  S.graded=false;responses={};SHUF={};GRADE=null;$('#screen').dataset.mode='practice';window.scrollTo(0,0);renderPractice();};
/* STUREV_V1546 回去看以前交的課文練習。
   本來只有交卷當下看得到對錯，之後就再也打不開了——
   老師在後台改了他寫的字，他也看不到。現在成績表每一列都點得進來。
   這是純看的：不會重做、不會重算分數、不會寫任何東西回資料庫。 */
H.reviewLesson=(id)=>{
  const l=(S.lessons||[]).find(x=>x&&x.id===id);
  const r=(typeof resultOf==='function')?resultOf(id):null;
  if(!l||!r||!r.answers){try{toast(LT({zh:'這一課還沒有作答記錄',cn:'这一课还没有作答记录',en:'No answers saved for this lesson yet',vi:'Bài này chưa có bài làm nào'}));}catch(e){}return;}
  S.practiceSet={mode:'lesson',lessonId:id,lesson:l,questions:questionsOf(id),title:lesTitle(l)};
  responses={};SHUF={};
  GRADE={answers:r.answers||{},score:r.score||0,total:r.total||0,hasWrite:false,doc:r};
  S.graded=true;S.ansReview=true;/* 不可以叫 S.review——那是單字卡複習在用的 */
  try{$('#screen').dataset.mode='practice';}catch(e){}
  window.scrollTo(0,0);renderPractice();};
H.back=()=>{S.practiceSet=null;S.graded=false;S.ansReview=false;$('#screen').dataset.mode='';window.scrollTo(0,0);renderSection();};
H.retry=()=>{S.graded=false;S.ansReview=false;responses={};SHUF={};GRADE=null;window.scrollTo(0,0);renderPractice();};
H.oradd=(_,b)=>{const qid=b.dataset.q;(responses[qid]||(responses[qid]=[])).push(Number(b.dataset.idx));const el=document.getElementById('order-'+qid);el.innerHTML=orderInner(S.questions.find(q=>q.id===qid));convEl(el);};
H.ordel=(_,b)=>{const qid=b.dataset.q;responses[qid].splice(Number(b.dataset.pos),1);const el=document.getElementById('order-'+qid);el.innerHTML=orderInner(S.questions.find(q=>q.id===qid));convEl(el);};
H.hwclear=(_,b)=>{const cv=document.getElementById('hw-'+b.dataset.q);if(cv){cv.getContext('2d').clearRect(0,0,cv.width,cv.height);cv.dataset.drawn='';}};
H.pcheck=(_,b)=>{const qid=(b&&b.dataset&&b.dataset.q)||_;const q=S.questions.find(x=>x.id===qid);if(!q)return;const fb=document.getElementById('pfb-'+qid);if(!fb)return;
  if(isManualQ(q)){const ans=(q.type!=='fill'&&q.answer&&q.answer.length)?q.answer.join(' / '):'';
    fb.className='q-feedback selfcheck';fb.innerHTML=`📝 ${th('selfcheckMsg')}${ans?` <span class="ans">｜${t('ans')}：${esc(ans)}</span>`:''}${q.explanation?`<div class="q-explain">💡 ${esc(q.explanation)}</div>`:''}`;fb.classList.remove('hide');bumpActivity(1);return;}
  const resp=readResp(q),ok=isCorrect(q,resp);let ct='';
  if(q.type==='choice')ct=t('ans')+'：'+esc((q.options||[])[Number(q.answer)]||'');
  else if(q.type==='fill')ct=t('ans')+'：'+esc((q.answer||[]).join(' / '));
  else if(q.type==='order')ct=t('ans')+'：'+esc((q.options||[]).join(' '));
  else if(q.type==='match')ct=t('ans')+'：'+(q.options||[]).map(p=>esc(p.l)+'→'+esc(viOf(p.r))).join('、');
  fb.className='q-feedback '+(ok?'ok':'no');fb.innerHTML=`${ok?'✓ '+t('correct'):'✗ '+t('wrong')}${ct?` <span class="ans">｜${ct}</span>`:''}${q.explanation?`<div class="q-explain">💡 ${esc(q.explanation)}</div>`:''}`;fb.classList.remove('hide');
  if(ok)bumpActivity(1);};
let RECORD={},MR=null,MRchunks=[];
H.recToggle=async(_,b)=>{const qid=b.dataset.q;
  if(MR&&MR.state==='recording'){MR.stop();return;}
  if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder)){toast(th('recDenied'));return;}
  let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:true});}catch(e){toast(th('recDenied'));return;}
  MRchunks=[];MR=new MediaRecorder(stream);
  MR.ondataavailable=e=>{if(e.data&&e.data.size)MRchunks.push(e.data);};
  MR.onstop=()=>{const blob=new Blob(MRchunks,{type:(MR&&MR.mimeType)||'audio/webm'});RECORD[qid]=blob;stream.getTracks().forEach(tk=>tk.stop());
    const au=document.getElementById('rec-audio-'+qid);if(au){au.src=URL.createObjectURL(blob);au.classList.remove('hide');}
    const bt=document.querySelector('[data-act="recToggle"][data-q="'+qid+'"]');if(bt){bt.classList.remove('recording');bt.textContent=th('recRedo');}
    const st=document.getElementById('rec-st-'+qid);if(st)st.textContent=th('recDone');};
  MR.start();b.classList.add('recording');b.textContent=th('recStop');
  const st=document.getElementById('rec-st-'+qid);if(st)st.textContent=th('recing');};
async function uploadHw(dataURL,key){const u=myUid()||'anon';
  const bin=atob(String(dataURL).split(',')[1]||'');const arr=new Uint8Array(bin.length);
  for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);
  const blob=new Blob([arr],{type:'image/png'});
  const ref=firebase.storage().ref('handwrite/'+u+'_'+String(key).replace(/[^\w-]/g,'')+'_'+Date.now()+'.png');
  await ref.put(blob);return await ref.getDownloadURL();}
async function uploadSpeak(blob,qid){const u=myUid();const ty=(blob.type||'');const ext=ty.indexOf('mp4')>=0?'m4a':ty.indexOf('ogg')>=0?'ogg':'webm';const ref=firebase.storage().ref('speech/'+u+'_'+qid+'_'+Date.now()+'.'+ext);await ref.put(blob);return await ref.getDownloadURL();}
H.saveDraft=async(silent)=>{const set=S.practiceSet;if(!set||set.mode!=='lesson'||S.preview)return;const qs=set.questions;
  const prev=S.results.find(x=>x.lesson_id===set.lessonId);if(prev&&prev.status==='done')return; // 已送出的不改成草稿
  const answers={};qs.forEach(q=>{if(q.type==='note')return;const resp=readResp(q);if(resp!=null&&resp!==''&&!(Array.isArray(resp)&&!resp.join('')))answers[q.id]=resp;});
  if(silent&&!Object.keys(answers).length)return;
  const btn=silent?null:document.querySelector('[data-act="saveDraft"]');if(btn){btn.disabled=true;btn.textContent='…';}
  try{const merged=Object.assign({},(prev&&prev.answers)||{},answers);
    await DB.upsertResult(set.lessonId,S.me.id,{uid:myUid(),answers:merged,status:'draft',saved_at:now()});
    {const u=myUid();const _r=u?await DB.listWhere('results','uid',u):(await DB.list('results')).filter(x=>x.student_id===S.me.id);splitResults(_r);}
    if(btn){btn.disabled=false;btn.textContent='💾 '+t('saveDraft');}if(!silent)toast('✓ '+t('draftSaved'));
  }catch(e){if(btn){btn.disabled=false;btn.textContent='💾 '+t('saveDraft');}if(!silent)toast(e.message);}};
H.submit=async()=>{const set=S.practiceSet,qs=set.questions;GRADE=gradeAll(qs);S.graded=true;
  /* TRYMODE_V743 試做：當場算分、顯示正解就停在這裡，
     後面所有的上傳、寫入成績、更新進度全部跳過。 */
  if(S.tryMode){window.scrollTo(0,0);renderPractice();
    toast(LT({zh:'試做：',cn:'试做：',en:'Demo: ',vi:'Chế độ thử: '})+GRADE.score+' / '+GRADE.total+LT({zh:'　（沒有存檔）',cn:'　（没有存档）',en:'  (not saved)',vi:'  (không lưu)'}));return;}
  bumpActivity(qs.length||1);
  const speaks=qs.filter(q=>q.type==='speak'&&RECORD[q.id]);
  if(speaks.length){toast(th('recUploading'));for(const q of speaks){try{GRADE.answers[q.id]=await uploadSpeak(RECORD[q.id],q.id);}catch(e){toast(LT({zh:'上傳錄音失敗：',cn:'上传录音失败：',en:'Could not upload the recording: ',vi:'Tải bản ghi âm lên thất bại: '})+(e.message||e));}}}
  if(set.mode==='vocab'){window.scrollTo(0,0);renderPractice();toast(GRADE.score===GRADE.total?'🎉 '+t('great'):t('done'));return;}
  try{
    if(set.mode==='lesson'){await DB.upsertResult(set.lessonId,S.me.id,{uid:myUid(),answers:GRADE.answers,score:GRADE.score,auto:GRADE.score,total:qs.filter(q=>q.type!=='note').length,status:GRADE.hasWrite?'pending':'done',manual:{},completed_at:now()});}
    else{const byL={};qs.forEach(q=>{(byL[q.lesson_id]=byL[q.lesson_id]||[]).push(q);});
      for(const lid of Object.keys(byL)){const r=S.results.find(x=>x.lesson_id===lid);const answers=Object.assign({},(r&&r.answers)||{});const manual=(r&&r.manual)||{};
        byL[lid].forEach(q=>{answers[q.id]=GRADE.answers[q.id];});
        const lq=S.questions.filter(x=>x.lesson_id===lid&&x.type!=='note');let autoSc=0,manualSc=0,pend=false;lq.forEach(q=>{if(isManualQ(q,answers[q.id])){if(manual[q.id]==='done')manualSc++;if(!manual[q.id])pend=true;}else if((q.id in answers)&&isCorrect(q,answers[q.id]))autoSc++;});/* AUTOFILL_V1458 */
        await DB.upsertResult(lid,S.me.id,{uid:myUid(),answers,score:autoSc+manualSc,auto:autoSc,total:lq.length,status:pend?'pending':'done',completed_at:now()});}}
    {const u=myUid();const _r=u?await DB.listWhere('results','uid',u):(await DB.list('results')).filter(x=>x.student_id===S.me.id);splitResults(_r);}
  }catch(e){toast(e.message);}
  window.scrollTo(0,0);renderPractice();
  toast(GRADE.score===GRADE.total?'🎉 '+t('great'):t('done'));};
H.flip=()=>{S.flashFlip=!S.flashFlip;renderCards();};
H.flprev=()=>{S.flashFlip=false;SHADOW=null;const n=vocabAll();if(!n.length)return;S.flashIdx=(S.flashIdx-1+n.length)%n.length;renderCards();};
H.flnext=()=>{S.flashFlip=false;SHADOW=null;const n=vocabAll();if(!n.length)return;S.flashIdx=(S.flashIdx+1)%n.length;renderCards();};
H.flashAuto=()=>{S.flashAuto=!S.flashAuto;try{localStorage.setItem('hyc_flashauto',S.flashAuto?'1':'0');}catch(e){}renderCards();};
H.flknow=(v)=>{const n=vocabAll();if(!n.length)return;const cur=n[S.flashIdx];if(cur&&typeof srsGrade==='function'){try{srsGrade(cur.front,v==='1');}catch(e){}}try{bumpActivity(1);}catch(e){}toast(v==='1'?'👍 記起來了':'再多看幾次！');S.flashFlip=false;SHADOW=null;S.flashIdx=(S.flashIdx+1)%n.length;renderCards();};

/* ====== 我的筆記（每課，打字＋手寫，自動同步） ====== */
function noteOf(lid){return (S.notes||[]).find(n=>n.note_lesson===lid);}
let _noteSaveT=null;
function _noteStamp(lid,ex,ts){if(ex)ex.updated_at=ts;const _tm=document.getElementById('note-time-'+lid);if(_tm)_tm.textContent=t('noteEdited')+'：'+fmtDT(ts);}
async function saveNoteText(lid,text){if(S.preview)return;const st=document.getElementById('note-st-'+lid);const ex=noteOf(lid);const _ts=now();try{if(ex){await DB.update('results',ex.id,{text:text,updated_at:_ts});ex.text=text;}else{const doc=await DB.insert('results',{kind:'note',note_lesson:lid,uid:myUid(),student_id:S.me.id,text:text,ink:'',updated_at:_ts});(S.notes=S.notes||[]).push(doc);}if(st)st.textContent='已儲存 ✓';_noteStamp(lid,noteOf(lid),_ts);}catch(e){if(st)st.textContent='儲存失敗，請稍後再試';}}
async function saveNoteHtml(lid,html){if(S.preview)return;const st=document.getElementById('note-st-'+lid);const ex=noteOf(lid);const _ts=now();try{if(ex){await DB.update('results',ex.id,{html:html,updated_at:_ts});ex.html=html;}else{const doc=await DB.insert('results',{kind:'note',note_lesson:lid,uid:myUid(),student_id:S.me.id,html:html,text:'',ink:'',updated_at:_ts});(S.notes=S.notes||[]).push(doc);}if(st)st.textContent='已儲存 ✓';_noteStamp(lid,noteOf(lid),_ts);}catch(e){if(st)st.textContent='儲存失敗，請稍後再試';}}
H.noteDownload=(id)=>{const ed=document.getElementById('note-rich-'+id);const note=noteOf(id);const html=((ed&&ed.innerHTML)||(note&&note.html)||'').trim();const plain=((ed&&ed.textContent)||(note&&note.text)||'').trim();if(!html&&!plain){toast(t('noteEmpty'));return;}
  const l=(S.lessons||[]).find(x=>x.id===id);const lt=l?(''+(l.title||'')):'';const stu=(S.me&&S.me.name)||'';const ts=(note&&note.updated_at)||now();
  const body=html?html:('<p>'+esc(plain).replace(/\n/g,'<br>')+'</p>');
  const doc='<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word" xmlns="http://www.w3.org/TR/REC-html40"><head><meta charset="utf-8"><title>'+LT({zh:'我的筆記',cn:'我的笔记',en:'My notes',vi:'Ghi chú của tôi'})+'</title><style>body{font-family:"Noto Sans TC","PMingLiU","MingLiU",sans-serif;font-size:14px;line-height:1.9;margin:32px}h2{margin:0 0 4px}.meta{color:#5B6B80;font-size:12px;margin:0 0 12px}hr{border:none;border-top:1px solid #C0CEE0}</style></head><body><h2>📝 我的筆記</h2><div class="meta">'+esc(stu)+(lt?(' · '+esc(lt)):'')+' · '+t('noteEdited')+'：'+fmtDT(ts)+'</div><hr>'+body+'</body></html>';
  const blob=new Blob(['﻿'+doc],{type:'application/msword'});const url=URL.createObjectURL(blob);const a=document.createElement('a');a.href=url;a.download=('我的筆記_'+(stu||'')+(lt?('_'+lt):'')).replace(/[\\/:*?"<>|\n]/g,'_')+'.doc';document.body.appendChild(a);a.click();document.body.removeChild(a);setTimeout(()=>URL.revokeObjectURL(url),1500);toast(LT({zh:'已下載 Word 檔',cn:'已下载 Word 档',en:'Word file downloaded',vi:'Đã tải tệp Word'}));};
H.noteFmt=(key)=>{const p=String(key).split('::'),lid=p[0],cmd=p[1];const ed=document.getElementById('note-rich-'+lid);if(ed)ed.focus();
  try{if(cmd.indexOf('hl:')===0){const c=cmd.slice(3);try{document.execCommand('styleWithCSS',false,true);}catch(_){}document.execCommand('hiliteColor',false,c==='none'?'transparent':c);const pop=document.getElementById('hl-pop-'+lid);if(pop)pop.classList.add('hide');}
  else if(cmd==='clear'){document.execCommand('removeFormat');try{document.execCommand('styleWithCSS',false,true);document.execCommand('hiliteColor',false,'transparent');}catch(_){}}
  else{document.execCommand(cmd,false,null);}}catch(_){}
  if(ed){const st=document.getElementById('note-st-'+lid);if(st)st.textContent='儲存中…';clearTimeout(_noteSaveT);_noteSaveT=setTimeout(()=>saveNoteHtml(lid,ed.innerHTML),500);}};
H.hlPop=(id)=>{const pop=document.getElementById('hl-pop-'+id);if(!pop)return;document.querySelectorAll('.hl-pop').forEach(p=>{if(p!==pop)p.classList.add('hide');});pop.classList.toggle('hide');};
H.noteSaveNow=(id)=>{const ed=document.getElementById('note-rich-'+id);if(!ed)return;clearTimeout(_noteSaveT);saveNoteHtml(id,ed.innerHTML);const st=document.getElementById('note-st-'+id);if(st)st.textContent='已儲存 ✓';toast(LT({zh:'筆記已儲存',cn:'笔记已保存',en:'Notes saved',vi:'Đã lưu ghi chú'}));};
document.addEventListener('mousedown',(e)=>{if(e.target&&e.target.closest&&(e.target.closest('.note-fmt')||e.target.closest('.hl-sw')))e.preventDefault();});
document.addEventListener('click',(e)=>{if(!(e.target.closest&&e.target.closest('.note-hl-wrap')))document.querySelectorAll('.hl-pop').forEach(p=>p.classList.add('hide'));});
/* 記住學生展開的是哪一課，讓送出／撤回等重繪後仍保持展開 */
H.goPrac=(lid)=>{
  const root=document.getElementById('app')||document;
  const folds=[...root.querySelectorAll('details.gp-fold')].filter(f=>f.querySelector('.gp-submit-row'));
  if(!folds.length)return;
  const isEmpty=f=>{const ins=[...f.querySelectorAll('textarea,input[type=text]')];
    return ins.length&&ins.some(i=>!String(i.value||'').trim());};
  const tgt=folds.filter(isEmpty)[0]||folds[0];
  let n=tgt;
  while(n){if(n.tagName==='DETAILS'&&!n.open)n.open=true;n=n.parentElement;}
  setTimeout(()=>{try{tgt.scrollIntoView({behavior:'smooth',block:'start'});}catch(_){tgt.scrollIntoView();}},140);
};
document.addEventListener('toggle',(e)=>{const d=e.target;if(d&&d.classList&&d.classList.contains('ls-sec')&&d.dataset&&d.dataset.sec){S.secOpen=S.secOpen||{};S.secOpen[d.dataset.sec]=d.open;}
  if(d&&d.classList&&d.classList.contains('ls-card')&&d.dataset&&d.dataset.lslid){if(d.open)S.openLesson=d.dataset.lslid;else if(S.openLesson===d.dataset.lslid)S.openLesson='';}},true);
document.addEventListener('focusout',(e)=>{const ed=e.target&&e.target.closest&&e.target.closest('.note-rich');if(ed){clearTimeout(_noteSaveT);saveNoteHtml(ed.dataset.lid,ed.innerHTML);}});
async function saveNoteInk(lid){if(S.preview){toast(LT({zh:'預覽模式無法儲存',cn:'预览模式无法保存',en:'Preview mode cannot save',vi:'Chế độ xem thử không lưu được'}));return;}const cv=document.getElementById('note-cv-'+lid);const data=cv?canvasDataURL(cv):null;const ex=noteOf(lid);try{if(ex){await DB.update('results',ex.id,{ink:data||''});ex.ink=data||'';}else{const doc=await DB.insert('results',{kind:'note',note_lesson:lid,uid:myUid(),student_id:S.me.id,text:'',ink:data||''});(S.notes=S.notes||[]).push(doc);}toast(LT({zh:'✍️ 手寫筆記已儲存',cn:'✍️ 手写笔记已保存',en:'✍️ Handwritten notes saved',vi:'✍️ Đã lưu ghi chú viết tay'}));}catch(e){toast(LT({zh:'儲存失敗：',cn:'保存失败：',en:'Could not save: ',vi:'Lưu không thành công: '})+((e&&e.message)||e));}}
function loadNoteInk(cv,dataURL){if(!cv||!dataURL)return;const img=new Image();img.onload=function(){try{cv.getContext('2d').drawImage(img,0,0,cv.width,cv.height);cv.dataset.drawn='1';}catch(_){}};img.src=dataURL;}
H.noteTab=(key,b)=>{const p=String(key).split('::'),lid=p[0],which=p[1];const tp=document.getElementById('note-type-'+lid),dp=document.getElementById('note-draw-'+lid);if(tp)tp.classList.toggle('hide',which!=='type');if(dp)dp.classList.toggle('hide',which!=='draw');if(b&&b.parentElement)b.parentElement.querySelectorAll('.note-tab').forEach(t=>t.classList.toggle('on',t===b));};
H.noteSaveInk=(id)=>saveNoteInk(id);
H.noteClearInk=(id)=>{const cv=document.getElementById('note-cv-'+id);if(cv){cv.getContext('2d').clearRect(0,0,cv.width,cv.height);cv.dataset.drawn='';}};
H.toggleNotes=(id)=>{const el=document.getElementById('ls-'+id);if(!el)return;const willOpen=!el.classList.contains('notes-open');
  document.querySelectorAll('.lesson-split.notes-open').forEach(x=>{if(x!==el){x.classList.remove('notes-open');const oc=x.closest('.ls-card');if(oc)oc.classList.remove('nt-wide');const oid=x.id.replace('ls-','');const ob=document.querySelector('.note-toggle[data-id="'+oid+'"]');if(ob){ob.classList.remove('on');ob.style.visibility='';}}});
  el.classList.toggle('notes-open',willOpen);const _card=el.closest('.ls-card');if(_card){_card.classList.toggle('nt-wide',willOpen);if(willOpen&&_card.tagName==='DETAILS')_card.open=true;}const tg=document.querySelector('.note-toggle[data-id="'+id+'"]');if(tg){tg.classList.toggle('on',willOpen);tg.style.visibility='';}
  document.body.classList.toggle('notes-active',!!document.querySelector('.lesson-split.notes-open'));
  if(willOpen){const ta=document.getElementById('note-rich-'+id);if(ta)setTimeout(()=>ta.focus(),80);}};
document.addEventListener('input',(e)=>{const ed=e.target&&e.target.closest&&e.target.closest('.note-rich');if(!ed)return;const lid=ed.dataset.lid;if(!ed.textContent.trim()&&ed.innerHTML!=='')ed.innerHTML='';const st=document.getElementById('note-st-'+lid);if(st)st.textContent='儲存中…';clearTimeout(_noteSaveT);_noteSaveT=setTimeout(()=>saveNoteHtml(lid,ed.innerHTML),800);});

document.addEventListener('click',(e)=>{
  if(!e.target.closest('.settings-wrap')){const m=$('#menu');if(m)m.classList.add('hide');}
  if(!e.target.closest('#zi-pop')&&!e.target.closest('.zi'))hideZiPopup();
  const b=e.target.closest('[data-act]');if(!b)return;const fn=H[b.dataset.act];if(fn){e.preventDefault();try{fn(b.dataset.id,b);}catch(err){showBlankErr(err);}/* BLANK_V1410 */}});
document.addEventListener('keydown',(e)=>{if(e.key==='Enter'&&e.target&&e.target.id==='dict-in'){e.preventDefault();H.dictCheck();}});
document.addEventListener('keydown',(e)=>{if(e.key==='Enter'&&e.target&&e.target.id==='mist-in'){e.preventDefault();H.mistCheck();}});

/* ============ 使用教學（第一次登入引導） ============ */
function guideHtml(){
  let steps=[['📖',t('g1t'),t('g1b')],['🔊',t('g2t'),t('g2b')],['✍️',t('g3t'),t('g3b')],['📊',t('g4t'),t('g4b')]];
  /* GDCL_V1622 Quinn：「這個是文言文課，沒有聽發音、練生詞」。只有文言文課的學生，換一套說明 */
  try{const ms=(typeof myLessons==='function'?myLessons():[])||[];
    if(ms.length&&ms.every(x=>x&&x.kind==='classical'))steps=[
      ['📜',LT({zh:'讀原文',cn:'读原文',en:'Read the text',vi:'Đọc bài văn'}),LT({zh:'課文一句一句排好。點黃色的詞看老師的注解，點其他字可以看拼音。',cn:'课文一句一句排好。点黄色的词看老师的注解，点其他字可以看拼音。',en:'The text is shown sentence by sentence. Tap a yellow word for your teacher’s note; tap other characters for pinyin.',vi:'Bài văn được chia từng câu. Chạm vào từ màu vàng để xem chú thích của giáo viên, chạm chữ khác để xem pinyin.'})],
      ['✍️',LT({zh:'寫筆記和翻譯',cn:'写笔记和翻译',en:'Notes & translation',vi:'Ghi chú và dịch'}),LT({zh:'每一句下面有兩格：「我的筆記」會自動存；「翻譯」寫這一句的白話意思。',cn:'每一句下面有两格：「我的笔记」会自动存；「翻译」写这一句的白话意思。',en:'Under each sentence: “My notes” saves automatically; “Translation” is where you write it in modern Chinese.',vi:'Dưới mỗi câu có hai ô: “Ghi chú” tự lưu; “Dịch” để viết nghĩa bằng tiếng Trung hiện đại.'})],
      ['📤',LT({zh:'送出',cn:'送出',en:'Send',vi:'Gửi bài'}),LT({zh:'寫完按「送出答案給老師」，老師會批改回覆你。',cn:'写完按「送出答案给老师」，老师会批改回复你。',en:'When finished, tap “Send to teacher”. Your teacher will review it.',vi:'Viết xong bấm “Gửi cho giáo viên”, giáo viên sẽ chấm và phản hồi.'})],
      ['📊',t('g4t'),LT({zh:'「我的成績」看老師的建議。',cn:'「我的成绩」看老师的建议。',en:'See your teacher’s comments in “My grades”.',vi:'Xem nhận xét của giáo viên trong “Kết quả của tôi”.'})]];}catch(e){}
  const row='display:flex;gap:12px;align-items:flex-start;margin:14px 0';
  return `<div id="guide-ov" style="position:fixed;inset:0;background:rgba(0,0,0,.55);z-index:9999;display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto">
    <div style="background:var(--card,#fff);color:var(--text,#16202E);max-width:440px;width:100%;border-radius:16px;padding:22px 22px 18px;box-shadow:0 20px 60px rgba(0,0,0,.35);max-height:90vh;overflow:auto">
      <div style="font-size:20px;font-weight:700;margin-bottom:4px">👋 ${t('gTitle')}</div>
      <div style="color:var(--muted);font-size:14px;margin-bottom:6px">${esc(t('gWelcome'))}</div>
      ${steps.map(([ic,ti,bo])=>`<div style="${row}"><div style="font-size:24px;line-height:1.2">${ic}</div><div><div style="font-weight:600">${esc(ti)}</div><div style="color:var(--muted);font-size:14px;margin-top:2px;line-height:1.55">${esc(bo)}</div></div></div>`).join('')}
      <div style="font-size:13px;color:var(--muted);margin:8px 0 14px">${esc(t('gTip'))}</div>
      <button class="btn btn-primary" style="width:100%;padding:13px;font-size:15px" data-act="closeGuide">${esc(t('gStart'))}</button>
    </div></div>`;
}
function showGuide(){const ex=document.getElementById('guide-ov');if(ex)ex.remove();document.body.insertAdjacentHTML('beforeend',guideHtml());}
H.showGuide=()=>{showGuide();};
/* STUGD_V1526 「看過了」本來記成一把共用的鑰匙（hyc_guide_seen），
   記的是「這台裝置」，不是「這個人」。同一台電腦或平板換第二位學生登入，
   他就永遠看不到這份教學了——教室、網咖、或是家裡共用一台的情況都會中。
   改成綁 uid。舊的那把鑰匙會轉移給現在登入的這位（他本來就看過了），
   然後刪掉，所以他不會被重問，別人也不會被連坐。 */
function gdKey(){var u='';try{u=myUid()||'';}catch(e){}return 'hyc_guide_seen_'+(u||'x');}
function gdMigrate(){
  try{
    if(!localStorage.getItem('hyc_guide_seen'))return;
    localStorage.setItem(gdKey(),'1');
    localStorage.removeItem('hyc_guide_seen');
  }catch(e){}
}
H.closeGuide=()=>{const el=document.getElementById('guide-ov');if(el)el.remove();try{localStorage.setItem(gdKey(),'1');}catch(e){}};
function maybeShowGuide(){if(S.preview)return;gdMigrate();try{if(localStorage.getItem(gdKey()))return;}catch(e){}showGuide();}


/* ══════════ OCREG_V1258 線上課會員（自學的人，不是老師收的正式學生）══════════
   會員登入以後走的是另一條路：不載入學生資料，只載入老師發佈的線上課，
   看影片、看生詞、做練習題（系統自動對答案）。 */
function memToday(){const d=new Date();const z=n=>String(n).padStart(2,'0');
  return d.getFullYear()+'-'+z(d.getMonth()+1)+'-'+z(d.getDate());}
function memPaidOk(){const u=String((S.member&&S.member.until)||'').trim();
  return !!(u&&u>=memToday());}
function ocYtId(u){const m=/(?:youtu\.be\/|v=|embed\/|shorts\/)([A-Za-z0-9_-]{6,})/.exec(String(u||''));
  return m?m[1]:'';}
function ocList(){return (S.ocs||[]).slice()
  .sort((a,b)=>(Number(a.order_index||0)-Number(b.order_index||0))
    ||String(a.created_at||'').localeCompare(String(b.created_at||'')));}
function ocLocked(l){return !!(l&&l.tier==='paid')&&!memPaidOk();}
function ocVocabRows(l){return String((l&&l.vocab)||'').split('\n')
  .map(x=>x.trim()).filter(Boolean)
  .map(x=>{const i=x.search(/[=＝]/);
    return i<0?{w:x,m:''}:{w:x.slice(0,i).trim(),m:x.slice(i+1).trim()};});}
/* OCGO_V1290 本來只有中文和越南文，英文介面會退回中文。四種語言補齊。 */
const OC_LVN={a1:{zh:'入門 A1',cn:'入门 A1',en:'Beginner A1',vi:'Nhập môn A1'},/* A1 和 A2 的越南文本來都是 Sơ cấp，看起來一模一樣 */
  a2:{zh:'初級 A2',cn:'初级 A2',en:'Elementary A2',vi:'Sơ cấp A2'},
  b1:{zh:'中級 B1',cn:'中级 B1',en:'Intermediate B1',vi:'Trung cấp B1'},
  b2:{zh:'中高級 B2',cn:'中高级 B2',en:'Upper-int. B2',vi:'Trung cấp cao B2'},
  c1:{zh:'高級 C1',cn:'高级 C1',en:'Advanced C1',vi:'Cao cấp C1'}};
function ocLvLabel(k){const m=OC_LVN[String(k||'')];return m?(LT(m)||m.zh):'';}

async function tryMember(user){
  try{
    const ms=await DB.listWhere('members','uid',user.uid);
    const m=(ms||[]).filter(x=>x&&!x.deleted_at)[0];
    if(!m)return false;
    await enterMember(m);
    return true;
  }catch(e){return isDeniedErr(e)?'denied':false;}/* MEMFIX_V1259 */
}
async function enterMember(m){
  S.member=m;
  /* 會員也要有一個 S.me，練習題那一套才能照用；id 用 mem_ 開頭，跟正式學生分得開 */
  S.me={id:'mem_'+m.id,name:m.name||'',uid:m.uid,member:true};
  $('#gate').classList.add('hide');$('#app').classList.remove('hide');
  try{applyChrome();}catch(e){}
  showLoad(true,'boot');
  try{
    await waitMax(loadMemberData(),20000,'會員資料');
    S.section='oc';S.ocOpen='';
    renderSection();
    try{DB.update('members',m.id,{last_seen:now()}).catch(()=>{});}catch(e){}
    /* MEMLOG_V1265 會員也留一筆登入紀錄，老師後台才看得到來過幾次、上次什麼時候來 */
    try{const _u=myUid();
      const _pd=(S.results||[]).find(x=>x&&x.lesson_id==='__progress');
      const _lg=((_pd&&Array.isArray(_pd.logins))?_pd.logins:[]).concat([now()]).slice(-100);
      DB.upsertResult('__progress',S.me.id,{uid:_u,member_id:m.id,student_name:(m.name||''),
        last_login:now(),last_active:now(),logins:_lg}).catch(()=>{});}catch(e){}
  }catch(e){var _m2=String((e&&e.message)||e);$('#screen').innerHTML=/^TIMEOUT:/.test(_m2)?stuckHtml(_m2.slice(8)):emptyHtml('⚠️','Error',esc(_m2));}
  finally{showLoad(false);}
}
async function loadMemberData(){
  const db=firebase.firestore();
  let ls=[];
  try{const sn=await db.collection('lessons').where('kind','==','oc').get();
    sn.forEach(d=>ls.push(Object.assign({id:d.id},d.data())));}catch(e){ls=[];}
  S.ocs=ls.filter(x=>x&&!x.deleted_at&&x.published);
  S.lessons=S.ocs;S.workbooks=[];S.quizzes=[];S.lqassigns=[];
  S.announcements=[];S.prons=[];S.classMeta=null;
  const ids=S.ocs.map(x=>x.id);const qs=[];
  for(let i=0;i<ids.length;i+=10){
    const chunk=ids.slice(i,i+10);if(!chunk.length)break;
    try{const sn=await db.collection('questions').where('lesson_id','in',chunk).get();
      sn.forEach(d=>qs.push(Object.assign({id:d.id},d.data())));}catch(e){}
  }
  S.questions=qs;
  const u=myUid();
  try{splitResults(u?await DB.listWhere('results','uid',u):[]);}catch(e){splitResults([]);}
  try{const st=document.createElement('style');st.id='oc-css';
    if(!document.getElementById('oc-css')){st.textContent=OC_CSS;document.head.appendChild(st);}}catch(e){}
}
const OC_CSS=`
/* OCGO_V1290 「接著上」那一張卡：左邊圖示、中間課名、右邊一顆走字。
   三種語言的字長度差很多，中間那格允許縮短顯示「…」，右邊的字永遠在同一條線上。 */
.ocm-go{display:flex;align-items:center;gap:14px;width:100%;text-align:left;cursor:pointer;
  border:1.5px solid var(--s-bd,#1E4C86);border-radius:14px;background:#fff;
  padding:14px 16px;margin-bottom:14px;min-height:72px}
.ocm-go:hover{background:var(--s-soft,#E4EDF9)}
.ocm-go-l{flex:none;width:40px;height:40px;border-radius:12px;display:grid;place-items:center;
  font-size:18px;background:var(--s-soft,#E4EDF9);color:var(--s-bd,#1E4C86)}
.ocm-go-t{flex:1 1 0;min-width:0}
.ocm-go-t i{display:block;font-style:normal;font-size:12.5px;color:var(--s-mut,#5B6B80);margin-bottom:2px}
.ocm-go-t b{display:block;font-size:16px;color:var(--s-ink,#16202E);
  white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.ocm-go-b{flex:none;font-weight:700;color:var(--s-bd,#1E4C86);white-space:nowrap;font-size:14.5px}
/* 程度篩選 */
.ocm-lv{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:14px}
.ocm-lv button{border:1px solid var(--s-line,#DCE5F0);background:#fff;border-radius:999px;
  padding:7px 14px;font-size:13.5px;font-weight:600;color:var(--s-mut,#5B6B80);cursor:pointer;
  min-height:34px;white-space:nowrap}
.ocm-lv button.on{background:var(--s-bd,#1E4C86);border-color:var(--s-bd,#1E4C86);color:#fff}
.ocm-g{display:grid;grid-template-columns:repeat(auto-fill,minmax(240px,1fr));gap:14px}
.ocm-c{border:1px solid var(--line);border-radius:14px;overflow:hidden;background:#fff;
  display:flex;flex-direction:column;cursor:pointer;text-align:left;padding:0}
.ocm-c:hover{box-shadow:0 4px 14px rgba(0,0,0,.08)}
.ocm-th{aspect-ratio:16/9;background:#EEF0F3 center/cover no-repeat;position:relative}
.ocm-th .lk{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;
  background:rgba(0,0,0,.45);color:#fff;font-size:24px}
.ocm-ph{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;color:#C7D8EF}
.ocm-ph svg{width:34px;height:34px;fill:none;stroke:currentColor;stroke-width:1.5;
  stroke-linecap:round;stroke-linejoin:round}
.ocm-b{padding:11px 13px 13px}
.ocm-b b{display:block;font-size:15px;line-height:1.4}
.ocm-b i{display:block;font-style:normal;color:var(--muted);font-size:12.5px;margin-top:5px;line-height:1.5}
.ocm-tags{display:flex;gap:6px;flex-wrap:wrap;margin-top:8px}
.ocm-v{position:relative;padding-top:56.25%;border-radius:12px;overflow:hidden;background:#16202E}
.ocm-v iframe{position:absolute;inset:0;width:100%;height:100%;border:0}
.ocm-vt{width:100%;border-collapse:collapse}
.ocm-vt td{border-bottom:1px solid var(--line);padding:9px 6px;vertical-align:top}
.ocm-vt td:first-child{font-weight:600;white-space:nowrap;width:1%;padding-right:18px}
`;
function ocCardHtml(l){
  const yt=ocYtId(l.video_url),lock=ocLocked(l);
  const th=yt?('background-image:url(https://i.ytimg.com/vi/'+yt+'/mqdefault.jpg)'):'';
  const ph=yt?'':'<span class="ocm-ph"><svg viewBox="0 0 24 24" aria-hidden="true">'
    +'<rect x="3" y="5" width="18" height="14" rx="2.6"/><path d="m10.4 9.4 4.6 2.6-4.6 2.6Z"/></svg></span>';
  const n=questionsOf(l.id).length;
  const r=(S.results||[]).find(x=>x&&x.lesson_id===l.id);
  return `<button class="ocm-c" data-act="ocOpen" data-id="${esc(l.id)}">
    <span class="ocm-th" style="${th}">${ph}${lock?'<span class="lk">🔒</span>':''}</span>
    <span class="ocm-b"><b>${esc(l.title||'')}</b>
      ${l.intro?`<i>${esc(String(l.intro).slice(0,60))}</i>`:''}
      <span class="ocm-tags">
        ${l.level?`<span class="tag">${esc(ocLvLabel(l.level))}</span>`:''}
        ${l.tier==='paid'?`<span class="tag" style="background:#FEF3C7;color:#92400E;border-color:#FDE68A">💎 ${LT({zh:'付費',cn:'付费',en:'Members',vi:'Trả phí'})}</span>`
          :`<span class="tag" style="background:#E1F0EA;color:#1F6A54;border-color:#bfe0cb">${LT({zh:'免費',cn:'免费',en:'Free',vi:'Miễn phí'})}</span>`}
        ${n?`<span class="tag">📝 ${n}</span>`:''}
        ${(r&&r.status==='done')?`<span class="tag" style="background:#E1F0EA;color:#1F6A54;border-color:#bfe0cb">✓ ${LT({zh:'做過了',cn:'做过了',en:'Done',vi:'Đã làm'})}</span>`:''}
      </span></span></button>`;
}
function renderMemberList(){
  const ls=ocList();
  const paid=memPaidOk();
  /* OCSUB_V1352 「標 💎 的要付費才看得到」本來不管有沒有付費課都印。
     一堂付費課都還沒有的時候，新來的人第一眼就被告知「有些要付錢」，
     但整頁全是免費的——是純粹的雜訊，而且會讓人以為自己看不到全部。
     改成只有真的存在付費課時才講。 */
  const hasPaid=ls.some(x=>x&&x.tier==='paid');
  const _sub=paid
      ?LT({zh:'全部課程都看得到，到期日 '+String(S.member.until||''),cn:'全部课程都看得到，到期日 '+String(S.member.until||''),
           en:'Full access until '+String(S.member.until||''),vi:'Xem được tất cả, đến '+String(S.member.until||'')})
      :(hasPaid?LT({zh:'標 💎 的要付費才看得到',cn:'标 💎 的要付费才看得到',
           en:'Lessons marked 💎 need a paid membership',vi:'Bài có 💎 cần hội viên trả phí'}):'');
  const head=`<div class="section-head"><h2>🎬 ${LT({zh:'線上課',cn:'在线课',en:'Online lessons',vi:'Khoá học online'})}</h2>
    ${_sub?`<span class="sub">${_sub}</span>`:''}</div>`;
  /* OCGO_V1290 ① 最上面一張「接著上」的卡片：有上次開過的就接著那一課，
     沒有的話就指向第一課（看得到的那一課），不要讓人自己找。 */
  const _pd=(S.results||[]).find(x=>x&&x.lesson_id==='__progress');
  const _lastId=(_pd&&_pd.last_oc)||'';
  const _last=_lastId?ls.find(x=>x.id===_lastId&&!ocLocked(x)):null;
  const _first=_last?null:ls.find(x=>!ocLocked(x));
  const _go=_last||_first;
  const _goCard=_go?`<button class="ocm-go" data-act="ocOpen" data-id="${esc(_go.id)}">
      <span class="ocm-go-l">${_last?'▶':'🎬'}</span>
      <span class="ocm-go-t">
        <i>${_last?LT({zh:'接著上次那一課',cn:'接着上次那一课',en:'Pick up where you left off',vi:'Học tiếp bài lần trước'})
                  :LT({zh:'從第一課開始',cn:'从第一课开始',en:'Start with lesson one',vi:'Bắt đầu từ bài đầu tiên'})}</i>
        <b>${esc(_go.title||'')}</b></span>
      <span class="ocm-go-b">${_last?LT({zh:'繼續',cn:'继续',en:'Continue',vi:'Học tiếp'})
                                    :LT({zh:'開始',cn:'开始',en:'Start',vi:'Bắt đầu'})} →</span>
    </button>`:'';
  /* OCGO_V1290 ② 程度篩選：只列真的有課的程度，沒有分程度就整排不出現。 */
  const _lvs=[...new Set(ls.map(x=>String(x.level||'')).filter(Boolean))]
    .sort((a,b)=>Object.keys(OC_LVN).indexOf(a)-Object.keys(OC_LVN).indexOf(b));
  const _cur=String(S.ocLv||'');
  const _bar=(_lvs.length>1)?`<div class="ocm-lv">
      <button class="${_cur?'':'on'}" data-act="ocLv" data-id="all">${LT({zh:'全部',cn:'全部',en:'All',vi:'Tất cả'})}　${ls.length}</button>
      ${_lvs.map(k=>`<button class="${_cur===k?'on':''}" data-act="ocLv" data-id="${esc(k)}">${esc(ocLvLabel(k)||k)}　${ls.filter(x=>String(x.level||'')===k).length}</button>`).join('')}
    </div>`:'';
  const _show=_cur?ls.filter(x=>String(x.level||'')===_cur):ls;
  $('#screen').innerHTML=head+_goCard+_bar+(_show.length
    ?`<div class="ocm-g">${_show.map(ocCardHtml).join('')}</div>`
    :(ls.length
      ?emptyHtml('🎬',LT({zh:'這個程度還沒有課',cn:'这个程度还没有课',en:'No lessons at this level yet',vi:'Trình độ này chưa có bài'}),
         LT({zh:'按上面的「全部」看所有課程。',cn:'按上面的「全部」看所有课程。',
             en:'Tap “All” above to see every lesson.',vi:'Bấm “Tất cả” ở trên để xem mọi bài học.'}))
      :emptyHtml('🎬',LT({zh:'還沒有課',cn:'还没有课',en:'No lessons yet',vi:'Chưa có bài học'}),
         LT({zh:'老師發佈以後就會出現在這裡。',cn:'老师发布以后就会出现在这里。',
             en:'Lessons will show up here once published.',vi:'Bài học sẽ hiện ở đây khi được đăng.'}))));
}
function renderMemberOne(){
  const l=(S.ocs||[]).find(x=>x&&x.id===S.ocOpen);
  if(!l){S.ocOpen='';renderMemberList();return;}
  const back=`<button class="btn btn-sm btn-ghost" data-act="ocBack">${t('back')}</button>`;
  if(ocLocked(l)){
    $('#screen').innerHTML=back+`<div class="card" style="margin-top:12px;text-align:center">
      <div style="font-size:40px">🔒</div>
      <h3 style="margin-top:8px">${esc(l.title||'')}</h3>
      <div class="muted" style="margin-top:8px;line-height:1.7">${LT({
        zh:'這一課要付費會員才看得到。<br>想上課的話，請直接跟老師聯絡。',
        cn:'这一课要付费会员才看得到。<br>想上课的话，请直接跟老师联系。',
        en:'This lesson is for paid members.<br>Please contact the teacher to join.',
        vi:'Bài này dành cho hội viên trả phí.<br>Bạn liên hệ với giáo viên nhé.'})}</div>
    </div>`;return;}
  const yt=ocYtId(l.video_url);
  const vs=ocVocabRows(l);
  const qs=questionsOf(l.id);
  const r=(S.results||[]).find(x=>x&&x.lesson_id===l.id);
  $('#screen').innerHTML=back
    +`<div class="section-head" style="margin-top:12px"><h2>${esc(l.title||'')}</h2>
       ${l.level?`<span class="sub">${esc(ocLvLabel(l.level))}</span>`:''}</div>`
    +(l.intro?`<div class="card"><div class="prose">${esc(l.intro)}</div></div>`:'')
    +(yt?`<div class="card"><div class="ocm-v"><iframe src="https://www.youtube.com/embed/${esc(yt)}?rel=0"
         allow="accelerometer;autoplay;clipboard-write;encrypted-media;picture-in-picture"
         allowfullscreen></iframe></div></div>`
       :`<div class="card">${emptyHtml('📺',LT({zh:'這一課還沒有影片',cn:'这一课还没有视频',en:'No video yet',vi:'Chưa có video'}),'')}</div>`)
    +(vs.length?`<div class="card"><div class="lesson-label">📖 ${LT({zh:'生詞',cn:'生词',en:'Vocabulary',vi:'Từ vựng'})}</div>
       <table class="ocm-vt">${vs.map(v=>`<tr><td>${esc(v.w)}</td><td>${esc(v.m)}</td></tr>`).join('')}</table></div>`:'')
    +(qs.length?`<div class="card" style="text-align:center">
        <div class="lesson-label" style="text-align:left">📝 ${LT({zh:'練習題',cn:'练习题',en:'Exercises',vi:'Bài tập'})}　${qs.length}</div>
        ${(r&&r.total)?`<div class="muted" style="margin:8px 0">${LT({zh:'上次成績',cn:'上次成绩',en:'Last score',vi:'Điểm lần trước'})}　${r.score}/${r.total}</div>`:''}
        <button class="btn btn-primary" style="margin-top:8px" data-act="openLesson" data-id="${esc(l.id)}">
          ${LT({zh:'開始做練習',cn:'开始做练习',en:'Start exercises',vi:'Bắt đầu làm bài'})}</button></div>`
      :'');
}
function renderMemberMine(){
  const ls=ocList().map(l=>({l:l,r:(S.results||[]).find(x=>x&&x.lesson_id===l.id)}))
    .filter(x=>x.r&&x.r.total);
  $('#screen').innerHTML=`<div class="section-head"><h2>📈 ${LT({zh:'我的紀錄',cn:'我的记录',en:'My record',vi:'Kết quả của tôi'})}</h2></div>`
    +(ls.length?`<div class="card"><table class="ocm-vt">${ls.map(x=>
        `<tr><td style="white-space:normal">${esc(x.l.title||'')}</td>
         <td style="text-align:right;white-space:nowrap">${x.r.score}/${x.r.total}</td></tr>`).join('')}</table></div>`
      :emptyHtml('📈',LT({zh:'還沒有紀錄',cn:'还没有记录',en:'Nothing yet',vi:'Chưa có kết quả'}),
        LT({zh:'做過練習題以後，成績會記在這裡。',cn:'做过练习题以后，成绩会记在这里。',
            en:'Your scores show up here after you do the exercises.',vi:'Điểm sẽ hiện ở đây sau khi bạn làm bài.'})));
}
function renderMemberAcct(){
  const m=S.member||{},paid=memPaidOk();
  $('#screen').innerHTML=`<div class="section-head"><h2>ℹ️ ${LT({zh:'我的帳號',cn:'我的账号',en:'My account',vi:'Tài khoản'})}</h2></div>
    <div class="card"><table class="ocm-vt">
      <tr><td>${LT({zh:'名字',cn:'名字',en:'Name',vi:'Tên'})}</td><td>${esc(m.name||'')}</td></tr>
      <tr><td>Email</td><td>${esc(m.email||'')}</td></tr>
      <tr><td>${LT({zh:'身分',cn:'身份',en:'Membership',vi:'Loại'})}</td><td>${paid
        ?('💎 '+LT({zh:'付費會員，可看到 ',cn:'付费会员，可看到 ',en:'Paid member, until ',vi:'Hội viên trả phí, đến '})+esc(m.until||''))
        :LT({zh:'免費會員',cn:'免费会员',en:'Free member',vi:'Hội viên miễn phí'})}</td></tr>
    </table>
    <div class="notice" style="margin-top:14px">${LT({
      zh:'想上付費的課，或想跟老師一對一上課，請直接跟老師聯絡。',
      cn:'想上付费的课，或想跟老师一对一上课，请直接跟老师联系。',
      en:'To unlock the paid lessons or take one-on-one classes, please contact the teacher.',
      vi:'Muốn học bài trả phí hoặc học 1 kèm 1, bạn liên hệ với giáo viên nhé.'})}</div>
    </div>`;/* ACCTLO_V1262 右上角本來就有「登出」，這裡不用再放一顆 */
}
function renderMemberScreen(){
  if(S.section==='mine')renderMemberMine();
  else if(S.section==='acct')renderMemberAcct();
  else if(S.ocOpen)renderMemberOne();
  else renderMemberList();
}
function renderMemberNav(){
  const items=[['oc','🎬',LT({zh:'線上課',cn:'在线课',en:'Lessons',vi:'Khoá học'})],
    ['mine','📈',LT({zh:'我的紀錄',cn:'我的记录',en:'Record',vi:'Kết quả'})],
    ['acct','ℹ️',LT({zh:'帳號',cn:'账号',en:'Account',vi:'Tài khoản'})]];
  $('#snav').innerHTML=items.map(([id,ic,lb])=>
    `<button class="${S.section===id?'on':''}" data-act="memSec" data-id="${id}">${navIc(id)||`<span class="ic">${ic}</span>`}${esc(lb)}</button>`).join('');
}

/* ============ 啟動 ============ */
/* ══════ STUCK_V1405 不要再讓學生卡在轉圈畫面 ══════
   Quinn：「按完開始上課就整個畫面都當掉」。她的 Console 有兩行
   Firestore 的 Listen/channel 404 和 WebChannelConnection transport errored，
   那代表連線斷在半路：get() 既不成功、也不失敗，就這樣一直掛著。

   原本 enter() 的順序是「先把登入卡藏起來、開轉圈 → await 三份資料
   → finally 關掉轉圈」。資料永遠不回來的時候 finally 不會執行，
   所以轉圈永遠不會停，也回不去登入頁——這就是她說的「整個畫面都當掉」。
   （不是畫面算太久，是在等一個不會來的回答。）

   兩層保險：
     ① waitMax()：每份資料給 20 秒，逾時就丟 TIMEOUT 錯誤，走原本的
        catch，變成一個看得懂又有鈕可按的畫面，而不是一直轉。
     ② showLoad(true,'boot') 另外壓一個 30 秒看門狗，萬一是別的地方
        掛住（不只這幾個 await），轉圈也會自己收掉並跳錯誤畫面。
        只有開機那一段才上看門狗，平常的小動作不受影響，
        免得正常但比較久的操作被誤判。
   順便把真正的錯誤訊息記下來顯示在畫面最下面：下次她截圖給我，
   我就知道是哪一段斷掉，不用再猜。 */
var _STUCK_T=null, _STUCK_LAST='';
try{
  window.addEventListener('unhandledrejection',function(ev){
    try{var r=ev&&ev.reason;_STUCK_LAST=String((r&&(r.message||r.code))||r||'').slice(0,160);}catch(e){}});
  window.addEventListener('error',function(ev){
    try{_STUCK_LAST=String((ev&&ev.message)||'').slice(0,160);}catch(e){}});
}catch(e){}

function waitMax(p,ms,what){
  return Promise.race([p,new Promise(function(_,rej){
    setTimeout(function(){rej(new Error('TIMEOUT:'+what));},ms);})]);
}
function stuckHtml(what){
  var extra=_STUCK_LAST?('<div style="margin-top:12px;font-size:12px;color:#8A7E72;word-break:break-all">'+esc(_STUCK_LAST)+'</div>'):'';
  return '<div class="empty"><div class="big">📡</div><b>連不上伺服器</b>'
   +'<div style="margin-top:8px;line-height:1.7">資料一直沒有回來。可能是網路不穩，'
   +'或是現在用的網路（學校、公司、公共 Wi-Fi）把連線擋掉了。<br>'
   +'先按「重新載入」試一次；還是一樣的話，換成手機網路或別的 Wi-Fi 再試。</div>'
   +'<div style="margin-top:16px;display:flex;gap:8px;justify-content:center;flex-wrap:wrap">'
   +'<button class="btn primary" onclick="try{location.reload()}catch(e){}" style="min-height:40px;padding:0 18px">重新載入</button>'
   +'<button class="btn" onclick="try{H.logout()}catch(e){location.reload()}" style="min-height:40px;padding:0 18px">回登入頁</button></div>'
   +'<div style="margin-top:12px;font-size:12px;color:#8A7E72">卡在：'+esc(what||'載入資料')+'</div>'
   +extra+'</div>';
}
function showStuck(what){
  try{var el=document.getElementById('app-loading');if(el)el.remove();}catch(e){}
  try{var sc=document.getElementById('screen');if(sc)sc.innerHTML=stuckHtml(what);}catch(e){}
}
function showLoad(b,why){let el=document.getElementById('app-loading');
  try{if(_STUCK_T){clearTimeout(_STUCK_T);_STUCK_T=null;}}catch(e){}
  if(b){if(!el){el=document.createElement('div');el.id='app-loading';el.className='loading-overlay';el.innerHTML='<div class="spinner"></div>';document.body.appendChild(el);}
    if(why==='boot'){try{_STUCK_T=setTimeout(function(){_STUCK_T=null;showStuck('載入資料（超過 30 秒）');},30000);}catch(e){}}
  }else if(el){el.remove();}}
async function enter(me){S.me=me;try{syncStart();}catch(e){}
  $('#gate').classList.add('hide');$('#app').classList.remove('hide');
  applyChrome();showLoad(true,'boot');
  try{await waitMax(loadMine(),20000,'我的資料');await waitMax(loadFam(),20000,'家庭帳單');await waitMax(loadProgress(),20000,'學習紀錄');try{loadMyFiles().then(()=>{try{if($('#screen')&&!$('#screen').dataset.mode)renderSection();}catch(e){}});}catch(e){}try{mistSyncPractice();}catch(e){}try{const _pd=(S.results||[]).find(x=>x.lesson_id==='__progress');const _lg=((_pd&&Array.isArray(_pd.logins))?_pd.logins:[]).concat([now()]).slice(-100);DB.upsertResult('__progress',S.me.id,{uid:myUid(),last_login:now(),last_active:now(),logins:_lg}).catch(()=>{});}catch(_){}S.section='home';renderSection();setTimeout(notifyDue,1200);setTimeout(maybeShowGuide,600);}catch(e){var _m=String((e&&e.message)||e);$('#screen').innerHTML=/^TIMEOUT:/.test(_m)?stuckHtml(_m.slice(8)):emptyHtml('⚠️','Error',esc(_m));}finally{showLoad(false);}}
/* FAMUID_V947 本來這裡是用 bill_group 查同帳戶的人，但那個查詢會把別人整份
   學生資料（含學費）撈回來，安全規則擋掉了，所以家庭帳單一直是空的。
   改成查老師那邊自動維護的 fam_uids：裡面是同帳戶每個人的 uid，
   用 array-contains 查，規則就能一筆一筆比對「我有沒有在這份名單裡」。 */
async function loadFam(){S.fam=null;
  const k=String((S.me&&S.me.bill_group)||'').trim();if(!k)return;
  const u=myUid();if(!u)return;
  try{
    const sn=await firebase.firestore().collection('students')
      .where('fam_uids','array-contains',u).get();
    const ms=[];sn.forEach(d=>ms.push(Object.assign({id:d.id},d.data())));
    const list=ms.filter(x=>x&&!x.deleted&&!x.deleted_at
      &&String(x.bill_group||'').trim()===k);
    if(list.length>1)S.fam={key:k,members:list};}
  catch(e){S.fam=null;}}
/* TRYMODE_V743 試做的橫幅用不一樣的顏色，免得跟唯讀的預覽搞混 */
try{const _st=document.createElement('style');
_st.textContent='.preview-bar.try-bar{background:#E1F0EA;border-color:#BFE0CB;color:#1F6A54}';
document.head.appendChild(_st);}catch(e){}
function showGate(msg){S.me=null;S.member=null;S.ocOpen='';$('#app').classList.add('hide');$('#gate').classList.remove('hide');renderGate();if(msg){const e=$('#g-err');if(e)e.textContent=msg;}}
/* TRYMODE_V743 老師的「👁 預覽」只能看，不能做——凡是會寫進資料庫的動作
   （送出、對答案、錄音、討論作答）在預覽模式一律被擋掉，所以看得到題目長怎樣，
   卻走不完學生「讀題→作答→送出→看到對錯」的流程，考題類的教材等於什麼都沒看到。
   試做模式：把「作答」那一層打開，「儲存」那一層繼續關著。
   所有題目都能真的做、當場看到對錯，但不寫進資料庫——
   不會產生成績、不會出現在批改台、不會影響任何學生的記錄。 */
const PREVIEW_TRY=(new URLSearchParams(location.search).get('try')==='1');
const PREVIEW_LID=new URLSearchParams(location.search).get('preview');
const PREVIEW_WB=new URLSearchParams(location.search).get('wbpreview');
function renderPreviewLesson(){
  const el=$('#screen');if(!el)return;
  const lesson=(S.lessons||[]).find(x=>x.id===S.previewLid);
  if(!lesson){el.innerHTML=emptyHtml('⚠️','找不到這一課','請回教師頁重新開啟預覽。');return;}
  S.section='content';el.dataset.mode='';
  const ttl=lesTitle(lesson);
  const _pvN=answerableOf(lesson.id).length;
  /* WORDQ_V744 只有題目的課，按鈕就寫「練習題」；而且直接跳進去，
     不用先看一頁空的「上課內容」再按一次。 */
  const _hasTxt=lessonDialogues(lesson).some(d=>d&&((d.content||'').trim()||parseVocab(d.vocabulary).length))
    ||!!(lesson.grammar_points&&lesson.grammar_points.length);
  const _qLab=_hasTxt?'✍️ 作業':'✍️ 練習題';
  const _pvSw=`<div class="pv-switch"><button class="btn btn-sm${_hasTxt?' btn-accent':''}" type="button" data-act="pvNoop">📖 ${LT({zh:'上課內容',cn:'上课内容',en:'Lesson content',vi:'Nội dung bài học'})}</button>${_pvN?`<button class="btn btn-sm${_hasTxt?'':' btn-accent'}" type="button" data-act="openLesson" data-id="${lesson.id}">${_qLab}（${_pvN} 題）</button>`:''}</div>`;
  el.innerHTML=`<div class="section-head"><h2>${esc(ttl)}</h2></div>${_pvSw}<div class="cards">${lessonCardHtml(lesson,0)}</div>`;
  try{convScreen();setupCanvases();}catch(e){}
  if(!_hasTxt&&_pvN&&!S._pvJumped){S._pvJumped=true;
    setTimeout(()=>{try{H.openLesson(lesson.id);}catch(e){}},60);}
  const bn=document.createElement('div');bn.className='preview-bar'+(S.tryMode?' try-bar':'');
  bn.textContent=S.tryMode
    ?'🎒 試做模式：可以像學生一樣真的作答、看到對錯。做的一切都不會存檔，也不會進批改台。'
    :'👁 預覽模式：跟學生看到的完全一樣（作答不會儲存）';
  el.insertBefore(bn,el.firstChild);
}
async function enterPreview(lid){S.me={id:'__preview',name:'預覽'};S.preview=true;S.tryMode=PREVIEW_TRY;
  $('#gate').classList.add('hide');$('#app').classList.remove('hide');applyChrome();
  const [l,q]=await Promise.all([DB.list('lessons'),DB.list('questions')]);S.lessons=l.filter(x=>!x.deleted_at&&x.kind!=='quiz'&&x.kind!=='announcement'&&x.kind!=='pron'&&x.kind!=='classmeta'&&x.kind!=='livesession'&&x.kind!=='livequiz'&&x.kind!=='lqassign'&&x.kind!=='workbook'&&x.kind!=='hanzitask'/* HZTASK_V1389 */&&x.kind!=='gametask'/* GAMEHW_V1553 */&&x.kind!=='writetask'&&x.kind!=='freehw');S.gameTasks=[];S.writeTasks=[];S.freeTasks=[];S.workbooks=l.filter(x=>x.kind==='workbook'&&!x.deleted_at).sort((a,b)=>(a.order_index||0)-(b.order_index||0));S.quizzes=[];S.lqassigns=[];S.announcements=[];S.prons=l.filter(x=>x.kind==='pron'&&!x.deleted_at);S.classMeta=l.find(x=>x.kind==='classmeta')||null;S.questions=q;S.results=[];S.sentences=[];S.quizResults=[];S.discussions=[];S.shadows=[];S.notes=[];S.annots=[];S.hwvs=[];
  S.previewLid=lid;
  renderPreviewLesson();
}

async function enterWbPreview(id){S.me={id:'__preview',name:'預覽'};S.preview=true;S.tryMode=PREVIEW_TRY;
  $('#gate').classList.add('hide');$('#app').classList.remove('hide');applyChrome();
  const l=await DB.list('lessons');
  S.lessons=[];S.questions=[];S.wbdocs=[];
  S.workbooks=l.filter(x=>x.kind==='workbook'&&!x.deleted_at).sort((a,b)=>(a.order_index||0)-(b.order_index||0));
  if(!S.workbooks.find(x=>x.id===id)){$('#screen').innerHTML=emptyHtml('⚠️','找不到這份作業簿','請回教師頁重新開啟預覽。');return;}
  S.section='wb';WB.id=id;WB.ans=null;WB.sel=null;WB.pick=null;WB.ordUsed={};
  renderSection();
  wbPreviewBar();
}
/* ---- PWA：到期本地通知 ---- */
/* DUE_V688 提醒的數量要跟畫面上那條一致：課、作業簿、小考、題庫練習都算 */
function dueCounts(){let overdue=0,soon=0;const bump=(d)=>{if(!d)return;if(d.cls==='badge-overdue')overdue++;else if(d.cls==='badge-soon')soon++;};
  try{myLessons().filter(l=>answerableOf(l.id).length).forEach(l=>{const r=resultOf(l.id);if(r&&r.status==='done')return;bump(dueInfo(l.due_date));});}catch(e){}
  try{myWorkbooks().forEach(w=>{const d=wbDocOf(w.id);if(d&&(d.status==='submitted'||d.status==='reviewed'))return;bump(dueInfo(w.due_date));});}catch(e){}
  try{(S.quizzes||[]).filter(qz=>assignedToMe(qz)).forEach(qz=>{if((S.quizResults||[]).some(r=>r&&r.quiz_id===qz.id))return;bump(dueInfo(qz.due_date));});}catch(e){}
  try{lqpMine().forEach(a=>{if(lqpDoc(a.id))return;bump(dueInfo(a.due_date));});}catch(e){}
  return{overdue,soon};}
function notifyDue(force){try{if(!('Notification'in window)||Notification.permission!=='granted')return;const d=dueCounts();if(!d.overdue&&!d.soon)return;
  const key='hyc_notifd_'+((S.me&&S.me.id)||'');const today=new Date().toISOString().slice(0,10);if(!force&&localStorage.getItem(key)===today)return;localStorage.setItem(key,today);
  const body=(d.overdue?('有 '+d.overdue+' 份作業已逾期。'):'')+(d.soon?('有 '+d.soon+' 份作業快到期。'):'');new Notification('華語作業簿',{body,icon:'icon-192.png'});}catch(e){}}
/* DUE_V688 分頁一直開著也會每天提醒一次（notifyDue 自己有「一天只提醒一次」的鎖） */
try{setInterval(function(){try{notifyDue();}catch(e){}},30*60*1000);}catch(e){}
H.enableNotify=()=>{if(!('Notification'in window)){toast(LT({zh:'此瀏覽器不支援通知',cn:'此浏览器不支持通知',en:'This browser does not support notifications',vi:'Trình duyệt này không hỗ trợ thông báo'}));return;}Notification.requestPermission().then(p=>{if(p==='granted'){toast(LT({zh:'已開啟提醒',cn:'已开启提醒',en:'Reminders turned on',vi:'Đã bật nhắc nhở'}));notifyDue(true);}renderSection();});};
/* SW_QUIET_V48 不再顯示「有新版本」提示條。新版本一裝好就默默接手，
   但「絕對不重新整理正在用的分頁」——妳下次自己開這一頁的時候就是新版了。
   （之前是跳一條提示條，妳沒按就每次開頁都再跳一次，很煩。） */
if('serviceWorker' in navigator){window.addEventListener('load',function(){
  function apply(reg){var w=reg&&reg.waiting;if(w){try{w.postMessage({type:'SKIP_WAITING'});}catch(e){}}}
  navigator.serviceWorker.register('sw.js',{updateViaCache:'none'}).then(function(reg){
    apply(reg);
    reg.addEventListener('updatefound',function(){
      var nw=reg.installing;if(!nw)return;
      nw.addEventListener('statechange',function(){if(nw.state==='installed')apply(reg);});
    });
    try{reg.update();}catch(e){}
  }).catch(function(){});
  /* 舊版留下來的提示條，如果還在畫面上就順手清掉 */
  var old=document.getElementById('sw-upd');if(old)old.remove();
});}
initConv();
applyTheme();
document.body.classList.toggle('lang-cn',S.lang==='cn');
renderGate();
if(window.firebase&&firebase.auth){
  firebase.auth().onAuthStateChanged(async(user)=>{
    if(user){
      if(PREVIEW_WB){try{await enterWbPreview(PREVIEW_WB);}catch(e){showGate('預覽載入失敗：'+(e.message||e));}return;}
      if(PREVIEW_LID){try{await enterPreview(PREVIEW_LID);}catch(e){showGate('預覽載入失敗：'+(e.message||e));}return;}
      if(REGING)return;/* MEMFIX_V1259 正在註冊，等 H.doReg 把會員資料建好 */
      try{const ss=await DB.listWhere('students','uid',user.uid);const me=ss[0];
        if(me)enter(me);
        else{const _mr=await tryMember(user);/* OCREG_V1258 自學會員 */
        if(_mr===true)return;
        else if(_mr==='denied'){S.gateFix=false;showGate('');const _e=$('#g-err');if(_e)_e.innerHTML=deniedMsg();}
        else if(LOGIN_TRIED){S.gateFix=true;showGate(t('notApproved'));}// 只有在「真的按了登入」後才提示尚未開通
        else showGate(''); // 一進頁面就有別的登入狀態（例如同瀏覽器登了老師帳號）→ 顯示乾淨的登入畫面，不要嚇人
        }
      }catch(err){showGate(LOGIN_TRIED?err.message:'');}
    }else{showGate((PREVIEW_LID||PREVIEW_WB)?'預覽需要先在教師頁登入（同一個瀏覽器）':'');}
  });
}

/* ===================== 📒 作業簿 Workbook ===================== */
var WB={id:null,sel:null,pick:null,dirty:false,timer:null};
function wbForLesson(l){if(!l)return null;
  return (S.workbooks||[]).find(w=>!w.deleted_at&&(w.lesson_id===l.id||((w.textbook||'')===(l.textbook||'')&&Number(w.order_index)===Number(l.order_index))))||null;}
function wbVisible(w){return !!w&&(S.preview||assignedToMe(w));}
function myWorkbooks(){return (S.workbooks||[]).filter(w=>S.preview||assignedToMe(w)).sort((a,b)=>(a.order_index||0)-(b.order_index||0));}
function wbDocOf(id){return (S.wbdocs||[]).find(x=>x.wb_lesson===id)||null;}
function wbOf(id){return (S.workbooks||[]).find(x=>x.id===id)||null;}
function wbData(w){return (w&&w.wb)||{};}
function wbL(m){const L=S.lang||'zh';return (m&&(m[L]||m.zh))||'';}
/* WBFREE_V754 free／free2／free3 是通用的「自己寫答案」區塊。
   課本裡很多大題是「聽完把數量寫下來」「看圖回答」「照短文填地圖」，
   既不是選擇題也不是重組，本來沒有地方放。這三個槽可以各自帶自己的標題、
   音檔和圖，放在 order 裡就會排到課本該在的位置。 */
function wbEmptyAns(){return {listen:{},vocab:{},cloze:{},match:{},gram:{},read:{},write:'',tone:{},pron:{},tf:{},py:{},hz:{},ord:{},dlg:{},dlg2:{},pic:{},g7:{},mcq:{},free:{},free2:{},free3:{}};}
function wbAns(){if(!WB.ans)WB.ans=wbEmptyAns();return WB.ans;}
H.wbTryAgain=()=>{WB.tryDoc=null;WB.ans=null;WB.ordUsed={};renderSection();wbPreviewBar();window.scrollTo(0,0);};
function wbPreviewBar(){
  if(!S.preview)return;
  const sc=document.getElementById('screen');if(!sc)return;
  const old=sc.querySelector('.preview-bar');if(old)old.remove();
  const bn=document.createElement('div');bn.className='preview-bar';
  if(!S.tryMode){bn.textContent='👁 預覽模式：這就是學生看到的作業簿畫面（作答不會儲存）';}
  else if(WB.tryDoc){bn.innerHTML='🎒 試做：已經對完答案了，分數和對錯都跟正式的一樣算，但沒有存檔。'
    +' <button class="btn btn-sm" data-act="wbTryAgain" style="margin-left:8px">↻ '+LT({zh:'再做一次',cn:'再做一次',en:'Try again',vi:'Làm lại'})+'</button>';}
  else{bn.textContent='🎒 試做模式：可以像學生一樣真的作答、真的送出。做的一切都不會存檔。';}
  sc.insertBefore(bn,sc.firstChild);}
/* WBTRY_V771 試做模式送出以後，用一份只存在記憶體裡的假記錄讓畫面切到「已批改」，
   對錯和分數都跟正式的一樣算，但不寫資料庫。重新整理就沒了。 */
function wbLocked(){if(S.preview)return !!(S.tryMode&&WB.tryDoc);
  const d=wbDocOf(WB.id);return !!(d&&(d.status==='submitted'||d.status==='reviewed'));}
function wbGraded(){if(S.preview)return (S.tryMode&&WB.tryDoc)?WB.tryDoc:null;
  const d=wbDocOf(WB.id);return (d&&(d.status==='submitted'||d.status==='reviewed'))?d:null;}

/* ---- 自動批改 ---- */
function wbNorm(s){s=String(s==null?'':s).trim();try{if(CONV.cn)s=CONV.cn(s);}catch(e){}return s.replace(/\s+/g,'');}
function wbGrade(w,ans){
  const d=wbData(w),out={listen:{ok:0,total:0},cloze:{ok:0,total:0},match:{ok:0,total:0},read:{ok:0,total:0}};
  const HD=(d.hand)||{};
  out.vocab={ok:0,total:0};
  (d.listen||[]).forEach(q=>{if(!q.ans)return;out.listen.total++;if((ans.listen||{})[q.n]===q.ans)out.listen.ok++;});
  (d.vocab||[]).forEach(q=>{if(!q.ans)return;out.vocab.total++;if((ans.vocab||{})[q.n]===q.ans)out.vocab.ok++;});
  ((d.cloze||{}).keys||[]).forEach(k=>{if(!k.ans)return;out.cloze.total++;if(wbNorm((ans.cloze||{})[k.n])===wbNorm(k.ans))out.cloze.ok++;});
  (((d.match||{}).rows)||[]).forEach(r=>{if(!r.ans)return;out.match.total++;if((ans.match||{})[r.n]===r.ans)out.match.ok++;});
  (((d.read||{}).qs)||[]).forEach(q=>{if(!q.ans)return;out.read.total++;if((ans.read||{})[q.n]===q.ans)out.read.ok++;});
  out.tone={ok:0,total:0};out.pron={ok:0,total:0};out.tf={ok:0,total:0};out.hz={ok:0,total:0};out.ord={ok:0,total:0};
  const _pl=x=>wbNorm(x).toLowerCase().replace(/[’'\u2018\u2019]/g,"'").replace(/[.,?!;:，。？！；：、]/g,'');
  const _zh=x=>wbNorm(x).replace(/[，。？！；：、,.?!;:\s]/g,'');
  if(!HD.tone)(d.tone||[]).forEach(q=>{if(!q.ans)return;out.tone.total++;if(_pl((ans.tone||{})[q.n])===_pl(q.ans))out.tone.ok++;});
  (d.pron||[]).forEach(q=>{if(!q.ans)return;out.pron.total++;if(String((ans.pron||{})[q.n]||'').trim().toLowerCase()===String(q.ans).trim().toLowerCase())out.pron.ok++;});
  (d.tf||[]).forEach(q=>{if(!q.ans)return;out.tf.total++;if(String((ans.tf||{})[q.n]||'').trim().toUpperCase()===String(q.ans).trim().toUpperCase())out.tf.ok++;});
  if(!HD.hz)(d.hz||[]).forEach(q=>((q.lines)||[]).forEach((ln,i)=>{if(!ln.ans)return;out.hz.total++;if(_zh((ans.hz||{})[q.n+'-'+i])===_zh(ln.ans))out.hz.ok++;}));
  if(!HD.ord)(d.ord||[]).forEach(q=>{if(!q.ans)return;out.ord.total++;if(_zh((ans.ord||{})[q.n])===_zh(q.ans))out.ord.ok++;});
  out.mcq={ok:0,total:0};
  (d.mcq||[]).forEach(q=>{if(!q.ans)return;out.mcq.total++;if(String((ans.mcq||{})[q.n]||'').toUpperCase()===String(q.ans).toUpperCase())out.mcq.ok++;});
  out.free={ok:0,total:0};
  ['free','free2','free3'].forEach(sec=>{(d[sec]||[]).forEach(q=>{
    if(!q.ans)return;out.free.total++;
    if(_zh((ans[sec]||{})[q.n])===_zh(q.ans))out.free.ok++;});});
  out.g7={ok:0,total:0};
  if(!HD.g7)(((d.g7||{}).groups)||[]).forEach(g=>(g.items||[]).forEach(it=>{
    if(!it.ans||/^（參考）|^\(參考\)/.test(String(it.ans).trim()))return;
    out.g7.total++;if(_zh((ans.g7||{})[g.k+'-'+it.n])===_zh(it.ans))out.g7.ok++;}));
  out.ok=out.listen.ok+out.vocab.ok+out.cloze.ok+out.match.ok+out.read.ok+out.tone.ok+out.pron.ok+out.tf.ok+out.hz.ok+out.ord.ok+out.g7.ok+out.mcq.ok+out.free.ok;
  out.total=out.listen.total+out.vocab.total+out.cloze.total+out.match.total+out.read.total+out.tone.total+out.pron.total+out.tf.total+out.hz.total+out.ord.total+out.g7.total+out.mcq.total+out.free.total;
  return out;
}

/* ---- 列表 ---- */
function wbStatusChip(w){
  const d=wbDocOf(w.id);
  if(!d)return `<span class="wb-st none">${wbL({zh:'還沒開始',cn:'还没开始',en:'Not started',vi:'Chưa làm'})}</span>`;
  if(d.status==='draft')return `<span class="wb-st draft">${wbL({zh:'✏️ 寫到一半',cn:'✏️ 写到一半',en:'✏️ In progress',vi:'✏️ Đang làm'})}</span>`;
  const sc=d.score||{};const s=(sc.total?` · ${sc.ok}/${sc.total}`:'');
  if(d.status==='reviewed')return `<span class="wb-st done">${wbL({zh:'✓ 老師已批改',cn:'✓ 老师已批改',en:'✓ Graded',vi:'✓ Đã chấm'})}${esc(s)}</span>`;
  return `<span class="wb-st sent">${wbL({zh:'📨 已送出',cn:'📨 已送出',en:'📨 Submitted',vi:'📨 Đã nộp'})}${esc(s)}</span>`;
}
function renderWb(){
  const el=$('#screen');
  if(WB.id&&wbOf(WB.id)){el.innerHTML=wbViewHtml(wbOf(WB.id));wbAfterRender();return;}
  WB.id=null;
  if(!S.preview){S.section='content';renderSection();return;}
  const ws=myWorkbooks();
  const head=`<div class="pg-h"><h2>📒 ${wbL({zh:'作業簿',cn:'作业簿',en:'Workbook',vi:'Sách bài tập'})}</h2></div><div class="hint" style="margin:-4px 0 14px">${wbL({zh:'課本後面的作業，可以直接在這裡寫，寫到一半離開也會留著。',cn:'课本后面的作业，可以直接在这里写，写到一半离开也会留着。',en:'Do the workbook here — your draft is saved automatically.',vi:'Làm bài tập ngay tại đây — bản nháp được lưu tự động.'})}</div>`;
  if(!ws.length){el.innerHTML=head+emptyHtml('📒',wbL({zh:'還沒有作業簿',cn:'还没有作业簿',en:'No workbook yet',vi:'Chưa có sách bài tập'}),wbL({zh:'老師開放以後就會出現在這裡。',cn:'老师开放以后就会出现在这里。',en:'It will appear here once your teacher assigns it.',vi:'Sẽ hiện ở đây khi giáo viên giao bài.'}));return;}
  const gb2={},go2=[];
  ws.forEach(w=>{const b=((w.textbook||'').trim())||wbL({zh:'其他',cn:'其他',en:'Other',vi:'Khác'});if(!gb2[b]){gb2[b]=[];go2.push(b);}gb2[b].push(w);});
  go2.sort((a,b)=>String(a).localeCompare(String(b),'zh-Hant'));
  go2.forEach(b=>gb2[b].sort((a,c)=>(Number(a.order_index)||0)-(Number(c.order_index)||0)));
  const wcard=w=>`<div class="wb-card" data-act="wbOpen" data-id="${esc(w.id)}"><h4>📒 ${esc(w.title||'作業簿')}</h4><div class="sub">${esc(w.wb_name||'')}${w.wb_en?(' · '+esc(w.wb_en)):''}</div>${wbStatusChip(w)}</div>`;
  el.innerHTML=head+go2.map(b=>`<div class="wb-book-hd">📚 ${esc(b)} <span class="wb-book-n">${gb2[b].length}</span></div><div class="wb-list">`+gb2[b].map(wcard).join('')+`</div>`).join('');
}

/* ---- 六大題 ---- */
function wbMcHtml(sec,q,label,graded){
  const a=(wbAns()[sec]||{})[q.n];
  /* WBMC5_V751 本來最多四個選項，當代作業簿的聽力題有到 e（五個人選一個），
     第五個會整個不見。沒有第五個選項的題目行為完全不變。 */
  const L=['A','B','C','D','E'],TX=[q.a,q.b,q.c,q.d,q.e];
  const opts=L.map((c,i)=>{
    if(!TX[i])return '';
    let cls='',mk='';
    if(graded&&q.ans){if(c===q.ans){cls=' ok';mk='✓';}else if(a===c){cls=' no';mk='✗';}}
    else if(a===c)cls=' on';
    return `<button class="wb-opt${cls}" type="button"${graded?' disabled':''} data-act="wbPick" data-id="${sec}|${q.n}|${c}"><span class="lab">${c}</span><span>${esc(TX[i])}</span>${mk?`<span class="mk">${mk}</span>`:''}</button>`;
  }).join('');
  /* WBQIMG_V752 課本上很多選擇題是「看圖選答案」，圖就在題目上面。
     這裡本來完全沒有圖的位子，匯進來只剩文字，學生看不到圖等於做不了。 */
  const pic=q.img?`<div class="wb-qimg"><img src="${esc(q.img)}" alt="" loading="lazy"></div>`:'';
  /* WBQT_V755 圖上本來就印著那句話了，上面再寫一次只是重複。
     有圖的時候就只留題號。 */
  const lab=(q.img&&!q.showq)?'':(label?esc(label):'');
  return `<div class="wb-q"><div class="wb-qt"><span class="wb-qn">${wbNo(q)}</span>${lab}</div>${pic}<div class="wb-opts">${opts}</div></div>`;
}
function wbListenHtml(w,graded){
  const d=wbData(w);const items=d.listen||[];
  let auds=(d.audios&&d.audios.length)?d.audios:[{i:1,label:'',url:w.audio_url||''}];
  auds=auds.map(a=>Object.assign({},a,{url:a.url||((a.i===1&&w.audio_url)?w.audio_url:'')}));
  const tip=`<div class="wb-hint">${wbL({zh:'聽音檔，選出正確的一個。',cn:'听音档，选出正确的一个。',en:'Listen and choose the correct one.',vi:'Nghe và chọn đáp án đúng.'})}</div>`;
  let out=tip;
  auds.forEach(a=>{
    const its=items.filter(q=>Number(q.g||1)===Number(a.i));
    if(!its.length&&auds.length>1)return;
    if(a.label)out+=`<div class="wb-sub">🔊 ${esc(a.label)}</div>`;
    out+=a.url?`<audio class="wb-audio" controls preload="metadata" src="${esc(a.url)}"></audio>`
      :`<div class="wb-hint">（${wbL({zh:'音檔還沒上傳',cn:'音档还没上传',en:'Audio not uploaded yet',vi:'Chưa có audio'})}${a.file?' '+esc(a.file):''}）</div>`;
    /* WBLQ_V751 這裡本來固定傳空字串，所以題目文字（「陳小姐喜歡喝什麼？」）
       整句不會顯示，學生只看得到選項。有寫題目的就顯示出來。 */
    out+=(its.length?its:items).map(q=>wbMcHtml('listen',q,q.q||'',graded)).join('');
  });
  return out;
}
function wbClozeHtml(w,graded){
  const c=wbData(w).cloze||{},ans=wbAns().cloze||{};
  const used={};Object.keys(ans).forEach(k=>{if(ans[k])used[ans[k]]=true;});
  const keyOf={};(c.keys||[]).forEach(k=>{keyOf[k.n]=k.ans;});
  const chips=graded?'':`<div class="wb-words">${(c.words||[]).map(x=>`<span class="wb-word ref${used[x]?' used':''}">${esc(x)}</span>`).join('')}</div>`;
  const paras=(c.paras||[]).map(p=>{
    const html=esc(p).replace(/[ \u3000]*\((\d+)\)[ \u3000]*/g,(m,n)=>{
      const v=ans[n]||'';
      if(graded){const k=keyOf[n]||'';const ok=k&&wbNorm(v)===wbNorm(k);
        return `<span class="wb-blank ${ok?'ok':'no'}"><span class="bn">${n}</span>${esc(v||'　')}</span>${(!ok&&k)?`<span class="wb-fix">→${esc(k)}</span>`:''}`;}
      const opts=`<option value="">${wbL({zh:'— 請選 —',cn:'— 请选 —',en:'— choose —',vi:'— chọn —'})}</option>`+(c.words||[]).map(x=>`<option value="${esc(x)}"${v===x?' selected':''}>${esc(x)}</option>`).join('');
      return `<span class="wb-bwrap"><span class="bn">${n}</span><select class="wb-sel${v?' filled':''}" data-wbn="${n}">${opts}</select></span>`;
    });
    return `<p class="wb-para">${html}</p>`;
  }).join('');
  const tip=graded?'':`<div class="wb-hint">${wbL({zh:'每個空格是一個下拉選單，點開來選一個詞就好；選錯可以再點開來換。',cn:'每个空格是一个下拉选单，点开来选一个词就好；选错可以再点开来换。',en:'Each blank is a dropdown — open it and pick a word. You can change it anytime.',vi:'Mỗi chỗ trống là một menu thả xuống — mở ra và chọn một từ.'})}</div>`;
  return tip+chips+paras;
}
function wbMatchHtml(w,graded){
  const mm=wbData(w).match||{},rows=mm.rows||[],ans=wbAns().match||{};
  const codes=rows.map(r=>r.code).filter(Boolean);
  const cells=rows.map(r=>{
    const a=ans[r.n]||'';
    const btns=codes.map(cd=>{let cls='';
      if(graded&&r.ans){if(cd===r.ans)cls=' ok';else if(a===cd)cls=' no';}
      else if(a===cd)cls=' on';
      return `<button class="wb-mb${cls}" type="button"${graded?' disabled':''} data-act="wbPick" data-id="match|${r.n}|${cd}">${cd}</button>`;}).join('');
    return `<div class="wb-ml"><span class="wb-qn">${r.n}</span><div class="wb-mtx">${esc(r.left)}<div class="wb-mpick">${btns}</div></div></div>`
          +`<div class="wb-mr"><span class="wb-ref-l">${esc(r.code)}</span><span>${esc(r.right)}</span></div>`;
  }).join('');
  const mob=`<div class="wb-mobref"><div class="wb-ref-h">${wbL({zh:'可以選的回應',cn:'可以选的回应',en:'Choices',vi:'Lựa chọn'})}</div>${rows.map(r=>`<div class="wb-ref-r"><span class="wb-ref-l">${esc(r.code)}</span><span>${esc(r.right)}</span></div>`).join('')}</div>`;
  return mob+`<div class="wb-mtbl">${cells}</div>`;
}
function wbGramHtml(w,graded,doc){
  const fb=(doc&&doc.feedback)||{};const ans=wbAns().gram||{};
  return `<div class="wb-hint">${wbL({zh:'請用括號裡的語法，替 B 寫出回答。',cn:'请用括号里的语法，替 B 写出回答。',en:"Answer as B using the pattern shown.",vi:'Trả lời thay B bằng mẫu câu đã cho.'})}</div>`+
   (wbData(w).gram||[]).map(g=>{
    const v=ans[g.n]||'';
    const body=graded?`<div class="wb-ta" style="min-height:auto;background:#FDF3D8">${v?esc(v).replace(/\n/g,'<br>'):('<span class="hint">'+LT({zh:'（未作答）',cn:'（未作答）',en:'(not answered)',vi:'(chưa trả lời)'})+'</span>')}</div>`
      :`<textarea class="wb-ta" rows="2" data-wb="gram" data-n="${g.n}" placeholder="B：…">${esc(v)}</textarea>`;
    const f=stuOrigHtml(doc,'g'+g.n,v)/* STUORIG_V1534 */+fixHtml(doc,'g'+g.n,v)/* GSHEET_V1641 */
      +(fb['g'+g.n]?`<div class="wb-fb">💬 ${esc(fbTxt(fb['g'+g.n]))}</div>`:'');
    return `<div class="wb-q"><div class="wb-qt"><span class="wb-qn">${g.n}</span>A：${esc(g.a)}${g.pattern?`<span class="wb-tag">${esc(g.pattern)}</span>`:''}</div><div style="margin-top:8px">${body}</div>${f}</div>`;
  }).join('');
}
function wbReadHtml(w,graded){
  const r=wbData(w).read||{};
  const box=(r.paras||[]).filter(x=>String(x||'').trim()).map(p=>
    `<p class="wb-para">${esc(p).replace(/\n/g,'<br>')}</p>`).join('');
  return (box?`<div class="wb-read"><div class="wb-read-t">${wbL({zh:'短文',cn:'短文',en:'Passage',vi:'Bài đọc'})}</div>${box}</div>`:'')+
    (r.qs||[]).map(q=>wbMcHtml('read',q,q.q,graded)).join('');
}
function wbWriteHtml(w,graded,doc){
  const wr=wbData(w).write||{};const v=wbAns().write||'';
  const n=String(v).replace(/\s/g,'').length;
  const cls=n===0?'':(n>=250&&n<=350?'good':(n<250?'bad':'bad'));
  const list=(arr,cl)=>arr&&arr.length?`<ol class="wb-ol">${arr.map(x=>`<li>${esc(x)}</li>`).join('')}</ol>`:'';
  const chips=(arr)=>arr&&arr.length?`<div class="wb-chips">${arr.map(x=>`<span class="wb-chip">${esc(x)}</span>`).join('')}</div>`:'';
  const body=graded?`<div class="wb-ta" style="min-height:auto;background:#FDF3D8;white-space:pre-wrap">${v?esc(v):('<span class="hint">'+LT({zh:'（未作答）',cn:'（未作答）',en:'(not answered)',vi:'(chưa trả lời)'})+'</span>')}</div>`
    :`<textarea class="wb-ta" id="wb-write" rows="14" data-wb="write" placeholder="${esc(wbL({zh:'在這裡寫…',cn:'在这里写…',en:'Write here…',vi:'Viết ở đây…'}))}">${esc(v)}</textarea><div class="wb-cnt ${cls}" id="wb-cnt">${n} ${wbL({zh:'字',cn:'字',en:'chars',vi:'chữ'})}</div>`;
  const fb=stuOrigHtml(doc,'write',v)/* STUORIG_V1534 */+fixHtml(doc,'write',v)/* GSHEET_V1641 */
    +((doc&&doc.feedback&&doc.feedback.write)?`<div class="wb-fb">💬 ${esc(fbTxt(doc.feedback.write))}</div>`:'');
  return (wr.intro?`<div class="wb-qt" style="margin-bottom:8px">${esc(wr.intro)}</div>`:'')
    +(wr.points&&wr.points.length?`<div class="wb-sub">${wbL({zh:'內容要包括',cn:'内容要包括',en:'Include',vi:'Cần có'})}</div>`+list(wr.points):'')
    +(wr.notes&&wr.notes.length?`<div class="wb-sub">${wbL({zh:'注意',cn:'注意',en:'Notes',vi:'Lưu ý'})}</div>`+list(wr.notes):'')
    +(!graded&&wr.words&&wr.words.length?`<div class="wb-sub">${wbL({zh:'參考詞語',cn:'参考词语',en:'Reference words',vi:'Từ vựng tham khảo'})}</div>`+chips(wr.words):'')
    +(!graded&&wr.patterns&&wr.patterns.length?`<div class="wb-sub">${wbL({zh:'參考句式',cn:'参考句式',en:'Reference patterns',vi:'Mẫu câu tham khảo'})}</div>`+chips(wr.patterns):'')
    +`<div style="margin-top:10px">${body}</div>`+fb;
}
/* ===== 時代華語一 作業簿：六大題 ===== */
function wbHandOn(sec){return !!((WB&&WB.hand)||{})[sec];}
function wbHwBox(sec,key,val,graded,ref,h){
  const rf=ref?`<div class="wb-ref">${wbL({zh:'參考答案',cn:'参考答案',en:'Answer',vi:'Đáp án'})}：${esc(ref)}</div>`:'';
  if(graded)return (val?`<img class="hw-img" src="${esc(val)}" alt="">`:`<div class="wb-filled"><span class="hint">${LT({zh:'（未作答）',cn:'（未作答）',en:'(not answered)',vi:'(chưa trả lời)'})}</span></div>`)+rf;
  return `<div class="qz-hwwrap"><canvas class="hw-canvas qz-hw wb-hw" data-sec="${esc(sec)}" data-key="${esc(String(key))}" width="1000" height="${h||170}"></canvas>
    <div class="hw-tools"><button class="btn btn-sm" type="button" data-act="wbHwClear" data-id="${esc(sec)}|${esc(String(key))}">${wbL({zh:'清除重寫',cn:'清除重写',en:'Clear',vi:'Xoá viết lại'})}</button>
    <span class="hint wb-hw-st" data-st="${esc(sec)}|${esc(String(key))}"></span></div></div>`;
}
function wbTxt(sec,key,val,graded,ref,okFlag){
  if(wbHandOn(sec))return wbHwBox(sec,key,val,graded,ref);
  if(graded){
    const shown=val?esc(val):('<span class="hint">'+LT({zh:'（未作答）',cn:'（未作答）',en:'(not answered)',vi:'(chưa trả lời)'})+'</span>');
    const mk=(okFlag===true)?'<span class="wb-mk ok">✓</span>':((okFlag===false)?'<span class="wb-mk no">✗</span>':'');
    const r=(ref&&okFlag!==true)?`<div class="wb-ref">${wbL({zh:'參考答案',cn:'参考答案',en:'Answer',vi:'Đáp án'})}：${esc(ref)}</div>`:'';
    return `<div class="wb-filled">${shown}${mk}</div>${r}`;
  }
  return `<input class="wb-in" type="text" data-wbt="${sec}" data-n="${esc(key)}" value="${esc(val||'')}" autocomplete="off">`;
}
/* WBNO_V756 題號本來直接印內部編號，像 A1、A2 ——那個字母只是為了讓
   同一區裡不同小題的答案不會互相蓋掉，不是給學生看的。
   大題是哪一組標題上已經寫了，所以題號只顯示 1、2、3。 */
function wbNo(q){return esc(String((q&&q.no!=null&&q.no!=='')?q.no:((q&&q.n)!=null?q.n:'')));}
function wbAudKey(w,sec,dflt){const m=(wbData(w).audioKeys)||{};return m[sec]||dflt;}
function wbAud(w,key){
  const as=(wbData(w).audios||[]).filter(a=>String(a.key||'').toUpperCase()===String(key).toUpperCase());
  const a=as[0]; if(!a)return '';
  return a.url?`<audio class="wb-audio" controls preload="metadata" src="${esc(a.url)}"></audio>`
    :`<div class="wb-hint">（${wbL({zh:'音檔還沒上傳',cn:'音档还没上传',en:'Audio not uploaded yet',vi:'Chưa có audio'})}）</div>`;
}
function wbToneHtml(w,graded){
  const a=wbAns().tone||{};
  return wbAud(w,wbAudKey(w,'tone','A'))+`<div class="wb-hint">${wbL({zh:'聽音檔，把聲調標上去（例：zhidao → zhīdào）。',cn:'听音档，把声调标上去（例：zhidao → zhīdào）。',en:'Listen and write the pinyin with tone marks.',vi:'Nghe rồi viết pinyin có dấu thanh.'})}</div>`
   +`<div class="wb-grid2">`+(wbData(w).tone||[]).map(q=>{
      const ok=q.ans?(wbNorm(a[q.n]||'').toLowerCase()===wbNorm(q.ans).toLowerCase()):null;
      return `<div class="wb-q"><div class="wb-qt"><span class="wb-qn">${wbNo(q)}</span><b class="wb-py">${esc(q.py||'')}</b></div>${wbTxt('tone',q.n,a[q.n],graded,q.ans,ok)}</div>`;}).join('')+`</div>`;
}
function wbPronHtml(w,graded){
  const a=wbAns().pron||{};
  return wbAud(w,wbAudKey(w,'pron','B'))+`<div class="wb-hint">${wbL({zh:'聽音檔，選出符合該題漢字的發音。',cn:'听音档，选出符合该题汉字的发音。',en:'Listen and choose the pronunciation that matches.',vi:'Nghe và chọn cách phát âm đúng.'})}</div>`
   +(wbData(w).pron||[]).map(q=>{
      const raw=[q.a,q.b,q.c];
      const opts=raw.filter(x=>x&&String(x).trim());
      const cur=String(a[q.n]||'');
      const letters=(q.letters&&String(q.letters).trim())?String(q.letters).split(/[,，\s／/]+/).filter(Boolean):(opts.length?['a','b','c'].slice(0,opts.length):['a','b','c']);
      let body;
      {
        body=letters.map((c,i)=>{
          let cls='',mk='';
          if(graded&&q.ans){if(c===String(q.ans).toLowerCase()){cls=' ok';mk='✓';}else if(cur.toLowerCase()===c){cls=' no';mk='✗';}}
          else if(cur.toLowerCase()===c)cls=' on';
          return `<button class="wb-opt pick${cls}" type="button"${graded?' disabled':''} data-act="wbPick" data-id="pron|${q.n}|${c}"><span class="lab">${c}</span>${(raw[i]&&String(raw[i]).trim()&&String(raw[i]).trim().toLowerCase()!==String(c).toLowerCase())?`<span>${esc(raw[i])}</span>`:''}${mk?`<span class="mk">${mk}</span>`:''}</button>`;}).join('');
      }
      return `<div class="wb-q"><div class="wb-qt"><span class="wb-qn">${wbNo(q)}</span>${annotate(q.q||'')}</div><div class="wb-pickrow">${body}</div></div>`;}).join('');
}
function wbMcqHtml(w,graded){
  return wbAud(w,wbAudKey(w,'mcq','C'))+`<div class="wb-hint">${wbL({zh:'聽對話，從 A、B、C 中選出正確的答案。',cn:'听对话，从 A、B、C 中选出正确的答案。',en:'Listen to the dialogue and choose A, B or C.',vi:'Nghe hội thoại rồi chọn A, B hoặc C.'})}</div>`
   +(wbData(w).mcq||[]).map(q=>wbMcHtml('mcq',q,q.q||'',graded)).join('');
}
function wbTfHtml(w,graded){
  const d=wbData(w),a=wbAns().tf||{};
  const intro=d.tfIntro?`<div class="wb-note">${annotate(d.tfIntro)}</div>`:'';
  return wbAud(w,wbAudKey(w,'tf','C'))+`<div class="wb-hint">${wbL({zh:'聽短文，對的選 O、錯的選 X。',cn:'听短文，对的选 O、错的选 X。',en:'Listen, then mark O if correct and X if incorrect.',vi:'Nghe rồi chọn O nếu đúng, X nếu sai.'})}</div>`
   +(graded?intro:'')
   +(d.tf||[]).map(q=>{
      const cur=String(a[q.n]||'');
      const btn=['O','X'].map(c=>{let cls='',mk='';
        if(graded&&q.ans){if(c===String(q.ans).toUpperCase()){cls=' ok';mk='✓';}else if(cur.toUpperCase()===c){cls=' no';mk='✗';}}
        else if(cur.toUpperCase()===c)cls=' on';
        return `<button class="wb-opt ox${cls}" type="button"${graded?' disabled':''} data-act="wbPick" data-id="tf|${q.n}|${c}"><span class="lab">${c}</span>${mk?`<span class="mk">${mk}</span>`:''}</button>`;}).join('');
      return `<div class="wb-q"><div class="wb-qt"><span class="wb-qn">${wbNo(q)}</span>${annotate(q.q||'')}</div><div class="wb-oxrow">${btn}</div></div>`;}).join('');
}
function wbPyHtml(w,graded){
  const a=wbAns().py||{};
  return `<div class="wb-hint">${wbL({zh:'寫出漢語拼音並標上聲調。',cn:'写出汉语拼音并标上声调。',en:'Write the pinyin with tone marks.',vi:'Viết pinyin có dấu thanh.'})}</div>`
   +(wbData(w).py||[]).map(q=>`<div class="wb-q"><div class="wb-qt"><span class="wb-qn">${wbNo(q)}</span></div>`
      +(q.lines||[]).map((ln,i)=>`<div class="wb-line">${ln.sp?`<span class="wb-sp">${esc(ln.sp)}：</span>`:''}<div class="wb-lb"><div class="wb-zh">${annotate(ln.zh||'')}</div>${wbTxt('py',q.n+'-'+i,a[q.n+'-'+i],graded,ln.ans,null)}</div></div>`).join('')
      +`</div>`).join('');
}
function wbHzHtml(w,graded){
  const a=wbAns().hz||{};
  const _zh=x=>wbNorm(x).replace(/[，。？！；：、,.?!;:\s]/g,'');
  /* WBHZAUD_V751 「寫出中國字」在當代的作業簿是聽寫題（聽錄音寫字），
     可是這一區本來沒有音檔位子，學生看不到播放鍵。
     沒有掛 hz 音檔的作業簿，wbAud 會回傳空字串，畫面跟以前一樣。 */
  return wbAud(w,wbAudKey(w,'hz',''))+`<div class="wb-hint">${wbL({zh:'看拼音，寫出中國字。',cn:'看拼音，写出中国字。',en:'Write the sentences in Chinese characters.',vi:'Viết câu bằng chữ Hán.'})}</div>`
   +(wbData(w).hz||[]).map(q=>`<div class="wb-q"><div class="wb-qt"><span class="wb-qn">${wbNo(q)}</span></div>`
      +(q.lines||[]).map((ln,i)=>{const k=q.n+'-'+i;const ok=ln.ans?(_zh(a[k])===_zh(ln.ans)):null;
        return `<div class="wb-line">${ln.sp?`<span class="wb-sp">${esc(ln.sp)}：</span>`:''}<div class="wb-lb"><div class="wb-py2">${esc(ln.py||'')}</div>${wbTxt('hz',k,a[k],graded,ln.ans,ok)}</div></div>`;}).join('')
      +`</div>`).join('');
}
/* WBORD_V752 重組本來只是把詞印出來，學生得自己一個字一個字打進下面的框，
   在手機上尤其花時間。改成點一下就照順序排進去，點錯再點一次拿掉，
   下面的框還是留著（可以自己補句號、問號，或整句自己打）。 */
function wbOrdHtml(w,graded){
  const a=wbAns().ord||{};
  const _zh=x=>wbNorm(x).replace(/[，。？！；：、,.?!;:\s]/g,'');
  const tip=graded?'':`<div class="wb-hint">${wbL({zh:'點詞就會照順序排到下面的框裡；點錯再點一次可以拿掉。標點符號自己補。',cn:'点词就会照顺序排到下面的框里；点错再点一次可以拿掉。标点符号自己补。',en:'Tap the words in order; tap again to remove. Add punctuation yourself.',vi:'Chạm vào từ theo thứ tự; chạm lại để bỏ. Tự thêm dấu câu.'})}</div>`;
  return `<div class="wb-hint">${wbL({zh:'把詞語排成一個句子。',cn:'把词语排成一个句子。',en:'Rearrange the words into a sentence.',vi:'Sắp xếp các từ thành câu.'})}</div>`+tip
   +(wbData(w).ord||[]).map(q=>{const ok=q.ans?(_zh(a[q.n])===_zh(q.ans)):null;
      const used=((WB.ordUsed||{})[q.n])||[];
      const toks=(q.toks||[]).map((t,i)=>graded
        ?`<span class="wb-tok">${annotate(t)}</span>`
        :`<button type="button" class="wb-tok pick${used.indexOf(i)>=0?' used':''}" data-act="wbOrdTok" data-id="${esc(q.n+'|'+i)}">${annotate(t)}</button>`).join('');
      /* WBORD2_V755 點完詞就等於答案了，下面本來還有一個空白輸入框，
         學生會以為還要再自己打一次。改成直接把排好的句子顯示出來。
         按鍵只用符號——這些是初級班，看不懂「退一個」「清空」這種字。 */
      const bar=graded?'':`<div class="wb-ordbar"><button type="button" class="btn btn-sm wb-ic" data-act="wbOrdUndo" data-id="${esc(String(q.n))}" title="${esc(wbL({zh:'退一個',cn:'退一个',en:'Undo',vi:'Lùi'}))}" aria-label="${esc(wbL({zh:'退一個',cn:'退一个',en:'Undo',vi:'Lùi'}))}">↩</button><button type="button" class="btn btn-sm wb-ic" data-act="wbOrdClr" data-id="${esc(String(q.n))}" title="${esc(wbL({zh:'清空',cn:'清空',en:'Clear',vi:'Xoá'}))}" aria-label="${esc(wbL({zh:'清空',cn:'清空',en:'Clear',vi:'Xoá'}))}">✕</button></div>`;
      const cur=a[q.n]||'';
      const line=graded
        ?wbTxt('ord',q.n,cur,graded,q.ans,ok)
        :`<div class="wb-ordline${cur?'':' empty'}" data-ordline="${esc(String(q.n))}">${cur?esc(cur):'　'}</div>`;
      return `<div class="wb-q"><div class="wb-qt"><span class="wb-qn">${wbNo(q)}</span></div><div class="wb-toks" data-ordtk="${esc(String(q.n))}">${toks}</div>${bar}<div style="margin-top:8px">${line}</div></div>`;}).join('');
}
/* 把目前點過的詞照順序組成句子，同時更新下面的框和上面的詞（變灰） */
function wbFreeHtml(w,graded,sec){
  const a=wbAns()[sec]||{};
  const _zh=x=>wbNorm(x).replace(/[，。？！；：、,.?!;:\s]/g,'');
  return (wbData(w)[sec]||[]).map(q=>{
    const ok=q.ans?(_zh(a[q.n])===_zh(q.ans)):null;
    const pic=q.img?`<div class="wb-qimg"><img src="${esc(q.img)}" alt="" loading="lazy"></div>`:'';
    return `<div class="wb-q"><div class="wb-qt"><span class="wb-qn">${wbNo(q)}</span><span style="flex:1">${tOptB(q.q||'')}</span></div>${pic}<div style="margin-top:6px">${wbTxt(sec,q.n,a[q.n],graded,q.ans,ok)}</div></div>`;
  }).join('');
}
function wbOrdSync(n){
  const w=wbOf(WB.id);if(!w)return;
  const q=((wbData(w).ord)||[]).find(x=>String(x.n)===String(n));if(!q)return;
  const used=((WB.ordUsed||{})[n])||[];
  const str=used.map(i=>(q.toks||[])[i]).filter(x=>x!=null).join('');
  const a=wbAns();if(!a.ord)a.ord={};a.ord[n]=str;
  document.querySelectorAll('input[data-wbt="ord"]').forEach(inp=>{
    if(String(inp.dataset.n)===String(n))inp.value=str;});
  document.querySelectorAll('[data-ordline]').forEach(el=>{
    if(String(el.dataset.ordline)!==String(n))return;
    el.textContent=str||'　';el.classList.toggle('empty',!str);});
  document.querySelectorAll('[data-ordtk]').forEach(row=>{
    if(String(row.dataset.ordtk)!==String(n))return;
    [].slice.call(row.children).forEach((b,i)=>{
      if(b.classList)b.classList.toggle('used',used.indexOf(i)>=0);});});
  wbTouch();
}
H.wbOrdTok=(id)=>{if(wbLocked())return;
  const p=String(id).split('|');const n=p[0],i=Number(p[1]);
  WB.ordUsed=WB.ordUsed||{};const u=(WB.ordUsed[n]=WB.ordUsed[n]||[]);
  const at=u.indexOf(i);
  if(at>=0)u.splice(at,1);else u.push(i);
  wbOrdSync(n);};
H.wbOrdUndo=(n)=>{if(wbLocked())return;
  WB.ordUsed=WB.ordUsed||{};(WB.ordUsed[n]=WB.ordUsed[n]||[]).pop();wbOrdSync(n);};
H.wbOrdClr=(n)=>{if(wbLocked())return;
  WB.ordUsed=WB.ordUsed||{};WB.ordUsed[n]=[];wbOrdSync(n);};
/* 七 語法練習（A／B 題組） */
function wbG7Html(w,graded){
  const a=wbAns().g7||{};const gs=((wbData(w).g7||{}).groups)||[];
  const _zh=x=>wbNorm(x).replace(/[，。？！；：、,.?!;:\s]/g,'');
  const auto=(it)=>!!(it.ans&&!/^（參考）|^\(參考\)/.test(String(it.ans).trim()));
  return `<div class="wb-hint">${wbL({zh:'照每一小題的要求改寫句子。','cn':'照每一小题的要求改写句子。',en:'Rewrite each sentence as instructed.',vi:'Viết lại câu theo yêu cầu.'})}</div>`
   +gs.map(g=>{
     const _ar=(g.arrow==null)?wbL({zh:'改寫成一句',cn:'改写成一句',en:'Rewrite as one sentence',vi:'Viết lại thành một câu'}):String(g.arrow);
     const arrow=_ar?`<div class="wb-g7ar">→ ${esc(_ar)}</div>`:'';
     const items=(g.items||[]).map(it=>{
       const key=g.k+'-'+it.n;const v=a[key]||'';
       const ok=auto(it)?(_zh(v)===_zh(it.ans)):null;
       const pat=it.pattern?`<span class="wb-tag">${esc(it.pattern)}</span>`:'';
       /* 題幹裡的 ＿＿＿＿ 也要能填：先讓學生把句子補完，再改寫 */
       const raw=String(it.q||'');
       let qh='';
       if(!it.img&&/[_＿]{2,}/.test(raw)){
         const parts=raw.split(/[_＿]{2,}/);
         parts.forEach((seg,bi)=>{qh+=annotate(seg);
           if(bi<parts.length-1){const bk=key+'-b'+bi,bv=a[bk]||'';
             qh+=graded?`<span class="wb-bl filled">${bv?esc(bv):'&nbsp;'}</span>`
               :`<input class="wb-bl" type="text" data-wbt="g7" data-n="${esc(bk)}" value="${esc(bv)}" autocomplete="off" placeholder="${esc(wbL({zh:'自己填',cn:'自己填',en:'your own',vi:'tự điền'}))}">`;}});
       } else qh=(it.img?'':tOptB(raw));
       return `<div class="wb-q"><div class="wb-qt"><span class="wb-qn">${esc(String(it.n))}</span><span style="flex:1">${qh}</span>${pat}</div>
         ${it.img?`<div class="wb-pic"><img src="${esc(it.img)}" alt="" loading="lazy"></div>`:''}
         ${arrow}
         <div>${wbTxt('g7',key,v,graded,it.ans,ok)}</div></div>`;}).join('');
     /* WBG7IMG_V753 名片、價目表那種圖是整個小題組共用的，放在小標題底下。
        「→ 改寫成一句」也不是每一種都對——填表格的不是改寫，
        所以每一組可以自己寫那一行要顯示什麼，寫空字串就整行不出現。 */
     const gimg=(g.aud?wbAud(w,g.aud):'')
       +(g.img?`<div class="wb-secimg"><img src="${esc(g.img)}" alt="" loading="lazy"></div>`:'');
     return `<div class="wb-g7g"><div class="wb-g7h">${esc(g.k)}. ${esc(g.title||'')}</div>${gimg}${items}</div>`;}).join('');
}
function tOptB(x){return esc(String(x||'')).replace(/[_＿]{2,}/g,'<span class="opt-blank">＿＿＿＿</span>').replace(/\n/g,'<br>');}
function wbDlgHtml(w,graded,doc,sec){
  sec=sec||'dlg';const pfx=(sec==='dlg2'?'d2':'d');
  const a=wbAns()[sec]||{};const fb=(doc&&doc.feedback)||{};
  const lines=(wbData(w)[sec]||[]);
  const hasBl=(x)=>/[_＿]{2,}/.test(String((x&&x.text)||''));
  const lineHtml=(ln)=>{
    const raw=String(ln.text||'');const parts=raw.split(/[_＿]{2,}/);let html='';
    parts.forEach((seg,k)=>{html+=annotate(seg);
      if(k<parts.length-1){const key=ln.i+'-'+k, v=a[key]||'';
        html+=graded?`<span class="wb-bl filled">${v?esc(v):'&nbsp;'}</span>`
          :`<input class="wb-bl" type="text" data-wbt="${sec}" data-n="${esc(key)}" value="${esc(v)}" autocomplete="off" placeholder="${esc(wbL({zh:'填這裡',cn:'填这里',en:'type here',vi:'điền vào đây'}))}">`;}});
    return (ln.sp?`<span class="wb-sp">${esc(ln.sp)}：</span>`:'')+`<span class="wb-zh dlgline">${html}</span>`;};
  /* 依時代華語三的呈現：一題一個編號卡，題幹在上、其餘對話當上下文 */
  const cards=[];let cur=null,n=0;
  lines.forEach(ln=>{
    if(hasBl(ln)){n++;cur={n,main:ln,ctx:[]};cards.push(cur);}
    else if(cur)cur.ctx.push(ln);
    else{n=n;cards.push({n:null,main:null,ctx:[ln]});}
  });
  const dImg=(sec==='dlg'&&wbData(w).dlgImg)?`<div class="wb-pic"><img src="${esc(wbData(w).dlgImg)}" alt="" loading="lazy"></div>`:'';
  return `<div class="wb-hint">${wbL({zh:'把對話補完，直接填在橫線上。',cn:'把对话补完，直接填在横线上。',en:'Fill in the blanks to complete the dialogue.',vi:'Điền vào chỗ trống để hoàn thành hội thoại.'})}</div>`
   +dImg
   +cards.map(c=>{
     if(!c.main)return `<div class="wb-q"><div class="wb-dlg-ctx">${c.ctx.map(lineHtml).join('<br>')}</div></div>`;
     const ln=c.main;
     const ref=(graded&&ln.ans)?`<div class="wb-ref">${wbL({zh:'參考答案',cn:'参考答案',en:'Answer',vi:'Đáp án'})}：${esc(ln.ans)}</div>`:'';
     const f=stuOrigHtml(doc,pfx+ln.i,(wbAns()[pfx==='d2'?'dlg2':'dlg']||{})[ln.i])/* STUORIG_V1534 */
       +(fb[pfx+ln.i]?`<div class="wb-fb">💬 ${esc(fbTxt(fb[pfx+ln.i]))}</div>`:'');
     const ctx=c.ctx.length?`<div class="wb-dlg-ctx">${c.ctx.map(lineHtml).join('<br>')}</div>`:'';
     return `<div class="wb-q"><div class="wb-qt"><span class="wb-qn">${c.n}</span><span class="wb-dlg-main">${lineHtml(ln)}</span></div>${ctx}${ref}${f}</div>`;}).join('');
}
function wbPicHtml(w,graded,doc){
  const a=wbAns().pic||{};const fb=(doc&&doc.feedback)||{};
  return `<div class="wb-hint">${wbL({zh:'看圖造句。',cn:'看图造句。',en:'Describe each picture in a sentence.',vi:'Nhìn tranh đặt câu.'})}</div>`
   +(wbData(w).pic||[]).map(q=>{
      const v=a[q.n]||'';
      const body=wbHandOn('pic')?wbHwBox('pic',q.n,v,graded,q.ans,240)
        :(graded?`<div class="wb-filled">${v?esc(v):('<span class="hint">'+LT({zh:'（未作答）',cn:'（未作答）',en:'(not answered)',vi:'(chưa trả lời)'})+'</span>')}</div>`+(q.ans?`<div class="wb-ref">${wbL({zh:'參考答案',cn:'参考答案',en:'Answer',vi:'Đáp án'})}：${esc(q.ans)}</div>`:'')
        :`<textarea class="wb-ta" rows="2" data-wb="pic" data-n="${q.n}" placeholder="…">${esc(v)}</textarea>`);
      const f=stuOrigHtml(doc,'p'+q.n,v)/* STUORIG_V1534 */
        +(fb['p'+q.n]?`<div class="wb-fb">💬 ${esc(fbTxt(fb['p'+q.n]))}</div>`:'');
      return `<div class="wb-q"><div class="wb-qt"><span class="wb-qn">${wbNo(q)}</span>${(q.hint&&!q.img)?`<span class="wb-tag">${esc(q.hint)}</span>`:''}</div>`
        +(q.img?`<div class="wb-pic"><img src="${esc(q.img)}" alt="" loading="lazy"></div>`:'')
        +`<div style="margin-top:8px">${body}</div>${f}</div>`;}).join('');
}
function wbSec(no,title,body,open){
  return `<details class="wb-sec"${open?' open':''}><summary><span class="wb-no">${no}</span>${esc(title)}</summary><div class="wb-body">${body}</div></details>`;
}
function wbViewHtml(w){
  const doc=wbDocOf(w.id);
  const graded=!!(doc&&(doc.status==='submitted'||doc.status==='reviewed'));
  if(!WB.ans)WB.ans=Object.assign(wbEmptyAns(),JSON.parse(JSON.stringify((doc&&doc.answers)||{})));
  WB.hand=(wbData(w).hand)||{};
  const d=wbData(w);
  const back=`<div class="lv-back"><button class="btn btn-ghost" data-act="wbBack">← ${wbL({zh:'回課程',cn:'回课程',en:'Back to course',vi:'Về khoá học'})}</button><span class="grow"></span></div>`;
  let score='';
  if(graded){const sc=doc.score||wbGrade(w,WB.ans);
    const pill=(lab,o)=>o&&o.total?`<span class="wb-spill">${lab} ${o.ok}/${o.total}</span>`:'';
    score=`<div class="wb-score"><div>${wbL({zh:'自動批改結果',cn:'自动批改结果',en:'Auto-graded',vi:'Chấm tự động'})}</div><b>${sc.ok||0} / ${sc.total||0}</b>
      <div class="wb-sgrid">${pill('聽力',sc.listen)}${pill('詞彙選擇',sc.vocab)}${pill('選詞填空',sc.cloze)}${pill('配合題',sc.match)}${pill('閱讀理解',sc.read)}${pill('聲調',sc.tone)}${pill('選發音',sc.pron)}${pill('聽對話選擇',sc.mcq)}${pill('短文O╱X',sc.tf)}${pill('寫漢字',sc.hz)}${pill('句子重組',sc.ord)}${pill('語法練習',sc.g7)}${pill('自己寫',sc.free)}</div>
      <div style="margin-top:9px;font-size:13px;opacity:.9">${doc.status==='reviewed'?wbL({zh:'需要老師批改的部分已批改 ✓',cn:'需要老师批改的部分已批改 ✓',en:'Teacher-graded parts done ✓',vi:'Phần giáo viên chấm đã xong ✓'}):wbL({zh:'語法對話和寫作等老師批改中…',cn:'语法对话和写作等老师批改中…',en:'Grammar & writing awaiting teacher…',vi:'Ngữ pháp & viết đang chờ giáo viên…'})}</div></div>`
      +((doc.overall&&String(doc.overall).trim())?`<div class="wb-fb"><b>💬 ${esc(LT({zh:'老師的評語',cn:'老师的评语',en:"Teacher's comment",vi:'Nhận xét của giáo viên'}))}</b><div style="margin-top:4px;white-space:pre-wrap">${esc(doc.overall)}</div></div>`:'');/* OVLAB_V1650 */
  }
  const CNN=['一','二','三','四','五','六','七','八','九','十','十一','十二','十三','十四','十五'];
  /* WBSEC_V751 作業簿的每一區本來標題是寫死的（「聽力測驗　A. 聲調辨識」那種），
     順序也是寫死的。那是照時代華語的作業簿長相定的，
     可是當代中文課程的作業簿大題名稱和順序完全不一樣，
     學生看到的就會跟手上那本書對不起來——第七大題跑到第六大題前面之類的。
     這裡讓每一本作業簿可以自己帶三樣東西：
       titles  每一區要顯示的標題（照課本上印的抄）
       hints   每一區開頭要多說的一句話（例如課本的英文指示）
       order   這些區塊要照什麼順序排（照課本的 I、II、III）
     三個都沒填就跟以前一模一樣，舊的作業簿不受影響。 */
  const _raw=[];const TT=(d.titles||{}),HH=(d.hints||{}),II=(d.imgs||{}),AA=(d.auds||{});
  /* WBSECIMG_V752 有些大題整段共用一張圖（名片、價目表、全家福），
     圖不屬於某一小題，而是整個大題的前提，所以放在標題底下、題目上面。 */
  /* WBSECAUD_V754 有些大題整段配一段錄音（聽完把答案寫下來那種），
     跟聲調／選發音那幾個固定的位子不一樣，所以可以自己指定。 */
  const push=(k,title,body)=>{_raw.push({k:k,t:TT[k]||title,
    b:(AA[k]?wbAud(w,AA[k]):'')
      +(HH[k]?('<div class="wb-hint">'+esc(HH[k])+'</div>'):'')
      +(II[k]?('<div class="wb-secimg"><img src="'+esc(II[k])+'" alt="" loading="lazy"></div>'):'')
      +body});};
  if((d.listen||[]).length)push('listen','聽力',wbListenHtml(w,graded));
  if((d.tone||[]).length)push('tone','聽力測驗　A. 聲調辨識',wbToneHtml(w,graded));
  if((d.pron||[]).length)push('pron','聽力測驗　B. 選出正確的發音',wbPronHtml(w,graded));
  if((d.mcq||[]).length)push('mcq','聽力測驗　C. 聽對話回答問題',wbMcqHtml(w,graded));
  if((d.tf||[]).length)push('tf','聽力測驗　'+((d.mcq||[]).length?'D':'C')+'. 聽短文回答問題',wbTfHtml(w,graded));
  if((d.py||[]).length)push('py','寫出漢語拼音和聲調',wbPyHtml(w,graded));
  if((d.hz||[]).length)push('hz','寫出中國字',wbHzHtml(w,graded));
  if((d.ord||[]).length)push('ord','句子重組',wbOrdHtml(w,graded));
  if((d.dlg||[]).length)push('dlg','完成對話',wbDlgHtml(w,graded,doc));
  if((d.dlg2||[]).length)push('dlg2','語法練習',wbDlgHtml(w,graded,doc,'dlg2'));
  if((d.pic||[]).length)push('pic','圖片描述',wbPicHtml(w,graded,doc));
  if((((d.g7||{}).groups)||[]).length)push('g7','語法練習',wbG7Html(w,graded));
  if((d.vocab||[]).length)push('vocab','詞彙選擇',
    `<div class="wb-hint">${wbL({zh:'從四個選項中選出最合適的一個。',cn:'从四个选项中选出最合适的一个。',en:'Choose the best of the four options.',vi:'Chọn phương án phù hợp nhất.'})}</div>`
    +(d.vocab||[]).map(q=>wbMcHtml('vocab',q,q.q,graded)).join(''));
  if(((d.cloze||{}).paras||[]).length)push('cloze','選詞填空',wbClozeHtml(w,graded));
  if(((d.match||{}).rows||[]).length)push('match','配合題',wbMatchHtml(w,graded));
  if((d.gram||[]).length)push('gram','請用語法完成下面的對話',wbGramHtml(w,graded,doc));
  if(((d.read||{}).paras||[]).length)push('read','閱讀理解',wbReadHtml(w,graded));
  if((d.free||[]).length)push('free','自己寫答案',wbFreeHtml(w,graded,'free'));
  if((d.free2||[]).length)push('free2','自己寫答案',wbFreeHtml(w,graded,'free2'));
  if((d.free3||[]).length)push('free3','自己寫答案',wbFreeHtml(w,graded,'free3'));
  if((d.write||{}).intro)push('write',(d.write||{}).title||'寫作練習',wbWriteHtml(w,graded,doc));
  if(Array.isArray(d.order)&&d.order.length){
    const ix=(x)=>{const i=d.order.indexOf(x.k);return i<0?999:i;};
    _raw.sort((a,b)=>ix(a)-ix(b));   /* 排序是穩定的，沒指定的維持原本順序排在後面 */
  }
  const secs=_raw.map((x,i)=>wbSec(CNN[i]||String(i+1),x.t,x.b,true));
  let bar='';
  if(S.preview)bar=`<div class="wb-bar"><span class="hint">${wbL({zh:'預覽模式，不會存檔',cn:'预览模式，不会存档',en:'Preview only',vi:'Chế độ xem trước'})}</span></div>`;
  else if(graded)bar=`<div class="wb-bar"><button class="btn btn-ghost" data-act="wbRecall">↩ ${wbL({zh:'撤回，我要再改',cn:'撤回，我要再改',en:'Withdraw & edit',vi:'Thu hồi & sửa'})}</button><span class="grow"></span><span class="hint" id="wb-tip">${doc&&doc.submitted_at?(wbL({zh:'送出時間',cn:'送出时间',en:'Submitted',vi:'Đã nộp'})+'：'+esc(fmtDT(doc.submitted_at))):''}</span></div>`;
  else bar=`<div class="wb-bar"><span class="hint" id="wb-tip"></span><span class="grow"></span><button class="btn btn-primary" data-act="wbSubmit">✅ ${wbL({zh:'送出作業',cn:'送出作业',en:'Submit',vi:'Nộp bài'})}</button></div>`;
  return back+`<div class="wb-wrap"><h2 style="margin:6px 0 4px">📒 ${esc(w.title||'作業簿')}</h2><div class="hint" style="margin-bottom:14px">${w.textbook?('📚 '+esc(w.textbook)+' · '):''}${esc(w.wb_name||'')}${w.wb_en?(' · '+esc(w.wb_en)):''}</div>${score}${secs.join('')}${bar}</div>`;
}
function wbAfterRender(){
  try{syncStickTop();}catch(e){}
  const el=$('#screen');if(!el)return;
  /* 手寫格：畫完 2.5 秒沒動作就自動存到雲端 */
  el.querySelectorAll('canvas.wb-hw').forEach(cv=>{
    if(cv.dataset.wired)return;cv.dataset.wired='1';
    try{setupCanvas(cv);}catch(e){}
    const sec=cv.dataset.sec,key=cv.dataset.key;
    const st=el.querySelector('.wb-hw-st[data-st="'+sec+'|'+key+'"]');
    const prev=((wbAns()[sec]||{})[key])||'';
    if(prev&&/^https?:/.test(prev)){const im=new Image();im.crossOrigin='anonymous';
      im.onload=()=>{try{cv.getContext('2d').drawImage(im,0,0,cv.width,cv.height);cv.dataset.drawn='1';}catch(e){}};im.src=prev;
      if(st)st.textContent=wbL({zh:'✓ 已存',cn:'✓ 已存',en:'✓ Saved',vi:'✓ Đã lưu'});}
    let t=null;
    const save=async()=>{
      const url0=canvasDataURL(cv,900);if(!url0)return;
      if(st)st.textContent=wbL({zh:'儲存中…',cn:'保存中…',en:'Saving…',vi:'Đang lưu…'});
      try{const url=await uploadHw(url0,'wb-'+WB.id+'-'+sec+'-'+key);
        const a=wbAns();if(!a[sec])a[sec]={};a[sec][key]=url;wbTouch();
        if(st)st.textContent=wbL({zh:'✓ 已存',cn:'✓ 已存',en:'✓ Saved',vi:'✓ Đã lưu'});
      }catch(e){if(st)st.textContent=wbL({zh:'存檔失敗，請再寫一筆',cn:'保存失败，请再写一笔',en:'Save failed',vi:'Lưu thất bại'});}};
    const bump=()=>{clearTimeout(t);if(st)st.textContent='…';t=setTimeout(save,2500);};
    cv.addEventListener('pointerup',bump);
    cv.addEventListener('pointerleave',()=>{if(cv.dataset.drawn==='1')bump();});
    cv.__hwSave=save;
  });
  el.querySelectorAll('select[data-wbn]').forEach(sel=>{
    sel.addEventListener('change',()=>{const a=wbAns();if(!a.cloze)a.cloze={};a.cloze[sel.dataset.wbn]=sel.value;wbTouch();wbRepaint();});
  });
  el.querySelectorAll('input[data-wbt]').forEach(inp=>{
    inp.addEventListener('input',()=>{const a=wbAns(),k=inp.dataset.wbt;if(!a[k])a[k]={};a[k][inp.dataset.n]=inp.value;wbTouch();});
  });
  el.querySelectorAll('textarea[data-wb]').forEach(ta=>{
    ta.addEventListener('input',()=>{
      const k=ta.dataset.wb;
      if(k==='write'){wbAns().write=ta.value;const c=document.getElementById('wb-cnt');
        if(c){const n=ta.value.replace(/\s/g,'').length;c.textContent=n+' '+wbL({zh:'字',cn:'字',en:'chars',vi:'chữ'});c.className='wb-cnt '+(n===0?'':(n>=250&&n<=350?'good':'bad'));}}
      else if(k==='pic'){const b=wbAns().pic||(wbAns().pic={});b[ta.dataset.n]=ta.value;}
      else (wbAns().gram)[ta.dataset.n]=ta.value;
      wbTouch();
    });
  });
}
function wbTouch(){
  if(S.preview||wbLocked())return;
  WB.dirty=true;const tip=document.getElementById('wb-tip');if(tip)tip.textContent='…';
  clearTimeout(WB.timer);WB.timer=setTimeout(wbSaveDraft,1500);
}
async function wbSaveDraft(){
  if(S.preview||!WB.id||wbLocked())return;
  try{
    const u=myUid();if(!u||!S.me)return;
    const existing=wbDocOf(WB.id);
    const payload={kind:'wb',lesson_id:'__wb__',wb_lesson:WB.id,uid:u,student_id:S.me.id,student_name:S.me.name||'',answers:JSON.parse(JSON.stringify(wbAns())),status:'draft',saved_at:new Date().toISOString()};
    if(existing){await DB.update('results',existing.id,payload);Object.assign(existing,payload);}
    else{const r=await DB.insert('results',payload);const id=(r&&r.id)?r.id:r;(S.wbdocs=S.wbdocs||[]).push(Object.assign({id},payload));}
    WB.dirty=false;const tip=document.getElementById('wb-tip');if(tip)tip.textContent=wbL({zh:'✓ 已自動存檔',cn:'✓ 已自动存档',en:'✓ Saved',vi:'✓ Đã lưu'});
  }catch(e){const tip=document.getElementById('wb-tip');if(tip)tip.textContent='';}
}
H.wbOpen=(id)=>{WB.id=id;WB.ans=null;WB.sel=null;WB.pick=null;WB.ordUsed={};S.section='wb';renderSection();window.scrollTo(0,0);};
H.wbBack=()=>{clearTimeout(WB.timer);if(WB.dirty)wbSaveDraft();WB.id=null;WB.ans=null;WB.sel=null;WB.pick=null;S.section='content';renderSection();window.scrollTo(0,0);};
H.wbHwClear=(id)=>{const p=String(id).split('|');
  const cv=document.querySelector('canvas.wb-hw[data-sec="'+p[0]+'"][data-key="'+p[1]+'"]');
  if(cv){const c=cv.getContext('2d');c.clearRect(0,0,cv.width,cv.height);cv.dataset.drawn='';}
  const a=wbAns();if(a[p[0]])a[p[0]][p[1]]='';wbTouch();
  const st=document.querySelector('.wb-hw-st[data-st="'+p[0]+'|'+p[1]+'"]');if(st)st.textContent='';};
H.wbPick=(id,btn)=>{if(wbLocked())return;const p=String(id).split('|');const a=wbAns();
  if(!a[p[0]])a[p[0]]={};
  a[p[0]][p[1]]=(a[p[0]][p[1]]===p[2])?'':p[2];
  wbTouch();
  /* 選出發音／O X：只改按鈕狀態，不重畫整頁，音檔才不會被打斷 */
  if((p[0]==='pron'||p[0]==='tf'||p[0]==='mcq')&&btn&&btn.parentElement){
    const cur=a[p[0]][p[1]];
    btn.parentElement.querySelectorAll('[data-act="wbPick"]').forEach(b=>{
      const q=String(b.dataset.id||'').split('|');
      if(q[0]===p[0]&&q[1]===p[1])b.classList.toggle('on',cur===q[2]);});
    return;
  }
  wbRepaint();};

function wbRepaint(){
  const w=wbOf(WB.id);if(!w)return;
  const open={};document.querySelectorAll('#screen .wb-sec').forEach((d,i)=>{open[i]=d.open;});
  const sc=window.scrollY;
  /* 記住音檔的播放位置與狀態，重畫後接回去，學生點選項時聲音不會斷 */
  const AU=[];document.querySelectorAll('#screen audio').forEach(a=>{AU.push({src:a.getAttribute('src')||'',t:a.currentTime||0,playing:!a.paused&&!a.ended,rate:a.playbackRate||1,vol:a.volume});});
  $('#screen').innerHTML=wbViewHtml(w);
  document.querySelectorAll('#screen .wb-sec').forEach((d,i)=>{if(open[i]!=null)d.open=open[i];});
  wbAfterRender();convScreen();window.scrollTo(0,sc);
  document.querySelectorAll('#screen audio').forEach(a=>{
    const st=AU.find(x=>x.src===(a.getAttribute('src')||''));if(!st)return;
    const go=()=>{try{a.currentTime=st.t;a.playbackRate=st.rate;a.volume=st.vol;if(st.playing)a.play().catch(()=>{});}catch(e){}};
    if(a.readyState>0)go();else a.addEventListener('loadedmetadata',go,{once:true});
  });
}
H.wbSubmit=async()=>{
  if(S.preview&&!S.tryMode)return;
  const w=wbOf(WB.id);if(!w)return;
  const a=wbAns();
  const _any=(o)=>o&&Object.keys(o).some(k=>o[k]);
  const empty=!['listen','cloze','match','read','gram','tone','pron','tf','mcq','py','hz','ord','dlg','pic','g7'].some(k=>_any(a[k]))&&!String(a.write||'').trim()
    &&![...document.querySelectorAll('canvas.wb-hw')].some(c=>c.dataset.drawn==='1');
  if(empty){toast(wbL({zh:'請先作答再送出',cn:'请先作答再送出',en:'Please answer first',vi:'Hãy làm bài trước'}));return;}
  const _cvs=[...document.querySelectorAll('canvas.wb-hw')].filter(c=>c.dataset.drawn==='1');
  if(_cvs.length){toast(wbL({zh:'手寫存檔中…',cn:'手写保存中…',en:'Saving handwriting…',vi:'Đang lưu chữ viết…'}));
    for(const c of _cvs){try{if(c.__hwSave)await c.__hwSave();}catch(e){}}}
  if(!confirm(wbL({zh:'確定送出？送出後客觀題會馬上對答案，第四、六大題交給老師批改。',cn:'确定送出？送出后客观题会马上对答案，第四、六大题交给老师批改。',en:'Submit now?',vi:'Nộp bài?'})))return;
  clearTimeout(WB.timer);
  if(S.preview&&S.tryMode){
    const sc=wbGrade(w,a);
    WB.tryDoc={id:'__try',status:'submitted',answers:JSON.parse(JSON.stringify(a)),score:sc,
      submitted_at:new Date().toISOString(),feedback:{}};
    renderSection();wbPreviewBar();window.scrollTo(0,0);
    toast(LT({zh:'試做：',cn:'试做：',en:'Demo: ',vi:'Chế độ thử: '})+((sc&&sc.ok)||0)+' / '+((sc&&sc.total)||0)+LT({zh:'　（不會存檔）',cn:'　（不会存档）',en:'  (not saved)',vi:'  (không lưu)'}));
    return;}
  try{
    const u=myUid();const score=wbGrade(w,a);
    const payload={kind:'wb',lesson_id:'__wb__',wb_lesson:WB.id,uid:u,student_id:S.me.id,student_name:S.me.name||'',answers:JSON.parse(JSON.stringify(a)),score,status:'submitted',submitted_at:new Date().toISOString()};
    const existing=wbDocOf(WB.id);
    if(existing){await DB.update('results',existing.id,payload);Object.assign(existing,payload);}
    else{const r=await DB.insert('results',payload);const id=(r&&r.id)?r.id:r;(S.wbdocs=S.wbdocs||[]).push(Object.assign({id},payload));}
    try{await mistAdd(wbWrongList(w,a));}catch(e){}
    WB.dirty=false;toast(wbL({zh:'✅ 已送出',cn:'✅ 已送出',en:'✅ Submitted',vi:'✅ Đã nộp'}));wbRepaint();window.scrollTo(0,0);
  }catch(e){toast((e&&e.message)||'送出失敗，請重試');}
};
H.wbRecall=async()=>{
  if(S.preview)return;const doc=wbDocOf(WB.id);if(!doc)return;
  if(!confirm(wbL({zh:'撤回後可以繼續修改，改完要再送出一次。確定嗎？',cn:'撤回后可以继续修改，改完要再送出一次。确定吗？',en:'Withdraw to edit again?',vi:'Thu hồi để sửa lại?'})))return;
  try{await DB.update('results',doc.id,{status:'draft'});doc.status='draft';wbRepaint();toast(wbL({zh:'已撤回，可以繼續修改',cn:'已撤回，可以继续修改',en:'Withdrawn',vi:'Đã thu hồi'}));}
  catch(e){toast((e&&e.message)||'撤回失敗');}
};



/* ── 原本 student.html 最後面那一塊：📲 加到主畫面的提示 ── */

(function(){
  try{
    if(navigator.standalone)return;
    if(window.matchMedia&&window.matchMedia('(display-mode: standalone)').matches)return;
    /* A2HSPC_V1343 本來按一次 ✕ 就永久不再出現（localStorage 存 '1'）。
       學生當初順手關掉，之後就再也找不到入口了。改成記 30 天。 */
    try{var _x=localStorage.getItem('qna_a2hs_x');
      if(_x){var _t=Number(_x);
        if(!_t||isNaN(_t)){localStorage.removeItem('qna_a2hs_x');}   /* 舊的 '1' 清掉 */
        else if(Date.now()-_t<30*24*3600*1000)return;}
    }catch(e){}
    var deferred=null;
    function bar(html){
      if(document.getElementById('a2hs'))return;
      var d=document.createElement('div');d.id='a2hs';
      d.style.cssText='position:fixed;left:12px;right:12px;bottom:12px;z-index:90;background:#1E4C86;color:#fff;border-radius:14px;padding:11px 14px;box-shadow:0 8px 24px rgba(0,0,0,.22);display:flex;align-items:center;gap:10px;font-size:14px;max-width:520px;margin:0 auto';
      d.innerHTML=html;document.body.appendChild(d);
      d.querySelector('[data-x]').onclick=function(){d.remove();try{localStorage.setItem('qna_a2hs_x',String(Date.now()));}catch(e){}};
      var ib=d.querySelector('[data-install]');
      if(ib)ib.onclick=async function(){if(deferred){deferred.prompt();try{await deferred.userChoice;}catch(e){}deferred=null;}d.remove();try{localStorage.setItem('qna_a2hs_x',String(Date.now()));}catch(e){}};
    }
    var X='<button data-x aria-label="close" style="background:transparent;border:0;color:#fff;font-size:20px;cursor:pointer;line-height:1;flex:none">×</button>';
    /* A2HSGATE_V1344b 這一條才是桌機 Chrome 真正會走的路。
       V1344 我只把三個備援分支改成「登入後才提示」，漏掉這裡，
       所以提示照樣出現在登入畫面上（Quinn 的截圖就是這個）。 */
    window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;
      afterLogin(function(){
      bar('<span style="flex:1">📲 加到主畫面，像 App 一樣開 · Thêm vào màn hình chính</span><button data-install style="background:#fff;color:#1E4C86;border:0;border-radius:999px;padding:7px 14px;font-weight:700;cursor:pointer;flex:none">安裝 · Cài</button>'+X);});});
    /* A2HS_V1330 學生回報「有『加到主畫面』的提示，但加不進去」。
       查過線上的 manifest、兩個圖示、service worker 都正常（都是 200），
       所以不是安裝條件沒滿足，是打開的地方不對：

       ① 從 Zalo／Facebook／Messenger 的訊息點進來，開的是那些 App 內建的瀏覽器。
          內建瀏覽器的「分享」選單根本沒有「加入主畫面」這一項，照著做一定找不到。
          越南的學生多半是從 Zalo 或 Facebook 點連結進來的，這應該就是主因。
       ② iPad 從 iPadOS 13 開始，useragent 自稱 Macintosh，
          原本的 /iphone|ipad|ipod/ 判斷不到，整條提示不會出現。

       所以分成三種情況講不同的話，而且都附一顆「複製網址」，
       這樣他可以直接貼到 Safari／Chrome 再裝。 */
    var ua=navigator.userAgent||'';
    var isIOS=/iphone|ipad|ipod/i.test(ua)
      ||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);/* iPadOS 13+ 自稱 Mac */
    var inApp=/(FBAN|FBAV|FB_IAB|Instagram|Line\/|MicroMessenger|Zalo|TikTok)/i.test(ua);
    var COPY='<button data-copy style="background:#fff;color:#1E4C86;border:0;border-radius:999px;padding:7px 13px;font-weight:700;cursor:pointer;flex:none">📋 複製網址</button>';
    /* A2HSGATE_V1344 Quinn 回報提示出現在「還沒登入」的畫面上。
       登入頁不該被打擾，而且那時學生根本還不知道這是什麼。
       改成等登入完成（S.me 有值）再提示，最多等 90 秒；
       一直沒登入就不提示。三個分支（App 內建、iOS、電腦）共用。 */
    function afterLogin(fn){
      var n=0;
      var t=setInterval(function(){
        n++;
        try{
          if(window.S&&S.me){clearInterval(t);setTimeout(fn,1200);return;}
        }catch(e){}
        if(n>60){clearInterval(t);}       /* 90 秒還沒登入就算了 */
      },1500);
    }
    function wire(d){
      var cb=d.querySelector('[data-copy]');
      if(!cb)return;
      cb.onclick=function(){
        var u=location.href;
        var done=function(){cb.textContent='✅ 已複製';};
        try{navigator.clipboard.writeText(u).then(done,function(){
          var t=document.createElement('textarea');t.value=u;document.body.appendChild(t);
          t.select();try{document.execCommand('copy');done();}catch(e){}t.remove();});}
        catch(e){}};
    }
    if(inApp){
      afterLogin(function(){
        bar('<span style="flex:1">📲 要加到主畫面，請先用 Safari／Chrome 打開這一頁'
          +'<br><span style="opacity:.85;font-size:12.5px">Để thêm vào màn hình chính, hãy mở trang này bằng Safari / Chrome</span></span>'+COPY+X);
        var d=document.getElementById('a2hs');if(d)wire(d);});
    }else if(isIOS){
      afterLogin(function(){
        bar('<span style="flex:1">📲 點下方「分享」→「加入主畫面」'
          +'<br><span style="opacity:.85;font-size:12.5px">Bấm Chia sẻ → Thêm vào màn hình chính</span></span>'+COPY+X);
        var d=document.getElementById('a2hs');if(d)wire(d);});
    }else{
      /* A2HSPC_V1343 Quinn 的學生回報「電腦加不進去」。
         原本只處理三種情況：beforeinstallprompt 有觸發、App 內建瀏覽器、iOS。
         桌機是第四種，完全沒被接到——
         Mac 的 Safari 永遠不會觸發 beforeinstallprompt，Firefox 根本不支援安裝，
         所以那些學生看到的是「什麼都沒有」，不是「按了沒反應」。
         線上的安裝條件我查過都正常（manifest、兩個圖示、sw 都是 200，HTTPS，standalone），
         所以缺的只是「告訴他要去哪裡按」。等 3 秒，Chrome 如果已經給了安裝鈕就不多嘴。 */
      afterLogin(function(){
        if(deferred)return;                                  /* Chrome/Edge 已經接手 */
        if(document.getElementById('a2hs'))return;
        try{if(matchMedia('(display-mode: standalone)').matches)return;}catch(e){}  /* 已經裝好了 */
        var how,howVi;
        if(/Edg\//.test(ua)){
          how='網址列最右邊有一個「安裝」圖示，點它就可以';
          howVi='Bấm biểu tượng cài đặt ở cuối thanh địa chỉ';
        }else if(/Firefox\//.test(ua)){
          how='Firefox 沒有安裝功能，請改用 Chrome 或 Edge 開這一頁';
          howVi='Firefox không cài được; hãy mở trang này bằng Chrome hoặc Edge';
        }else if(/Chrome\//.test(ua)){
          /* A2HSGATE_V1344 本來寫「（⊞）」和「⋮」。⊞ 在中文字型裡看起來就是「田」，
             學生會以為是個字；⋮ 很多字型沒有這個字，畫面上整個空掉（Quinn 的截圖）。
             改成用講的，不靠符號。 */
          how='網址列最右邊有一個「安裝」圖示，點它就可以；沒看到的話按右上角的三個點選單 →「投放、儲存及分享」→「安裝」';
          howVi='Bấm biểu tượng cài đặt ở cuối thanh địa chỉ, hoặc menu ba chấm ở góc trên bên phải → Cài đặt';
        }else if(/Safari\//.test(ua)){
          how='Safari 上方選單「檔案」→「加入 Dock」';
          howVi='Safari: menu Tệp (File) → Thêm vào Dock';
        }else{
          how='用 Chrome 或 Edge 開這一頁，網址列右邊會出現「安裝」圖示';
          howVi='Mở bằng Chrome hoặc Edge, biểu tượng cài đặt sẽ hiện ở thanh địa chỉ';
        }
        bar('<span style="flex:1">💻 '+how
          +'<br><span style="opacity:.85;font-size:12.5px">'+howVi+'</span></span>'+COPY+X);
        var d=document.getElementById('a2hs');if(d)wire(d);});
    }
  }catch(e){}
})();
/* CLNAV_V1058 文言文的「第幾段」小方塊。沒有段落就自己躲起來。 */
(function(){
  var box=null,raf=0;
  function segs(){
    var a=[],all=document.querySelectorAll('.cl-line');
    for(var i=0;i<all.length;i++){
      var e=all[i];
      if(e.closest&&e.closest('.cl-qs'))continue;     /* 問答不算段 */
      if(!e.offsetParent)continue;                     /* 收起來的不算 */
      a.push(e);}
    return a;}
  function mount(){
    if(box)return box;
    box=document.createElement('div');box.id='clnav';box.setAttribute('data-novi','1');
    box.innerHTML='<button type="button" data-k="top" title="回到最上面">\u21E7</button>'
      +'<button type="button" data-k="up" title="上一段">\u25B2</button>'
      +'<b></b>'
      +'<button type="button" data-k="down" title="下一段">\u25BC</button>';
    box.addEventListener('click',function(ev){
      var b=ev.target.closest('button');if(!b)return;
      var k=b.dataset.k,L=segs();if(!L.length)return;
      if(k==='top'){window.scrollTo({top:0,behavior:'smooth'});return;}
      var i=at(L),j=(k==='up')?i-1:i+1;
      if(j<0)j=0; if(j>L.length-1)j=L.length-1;
      var y=L[j].getBoundingClientRect().top+window.pageYOffset-84;
      window.scrollTo({top:Math.max(0,y),behavior:'smooth'});});
    document.body.appendChild(box);return box;}
  function at(L){
    var line=window.innerHeight*0.32,i=0;
    for(var k=0;k<L.length;k++){
      if(L[k].getBoundingClientRect().top<=line)i=k;else break;}
    return i;}
  function paint(){
    raf=0;
    var L=segs();
    if(L.length<4){if(box)box.classList.remove('on');return;}
    var b=mount();b.classList.add('on');
    var i=at(L),last=L[L.length-1].getBoundingClientRect();
    var inQ=last.bottom<window.innerHeight*0.32;
    /* SEGVI_V1277 這一條浮動的段落導覽本來寫死中文，越南文介面的學生看到的是
       「3 / 8 段」。原本有一個 zh 變數算好了卻沒用到，等於白算。 */
    var _vi=((document.documentElement.lang||'').indexOf('vi')>=0)
      ||(window.S&&S.lang==='vi');
    b.querySelector('b').textContent=inQ?(_vi?'H\u1ecfi \u0111\u00e1p':'\u554F\u7B54')
      :((i+1)+' / '+L.length+(_vi?' \u0111o\u1ea1n':' \u6BB5'));
    var bs=b.querySelectorAll('button');
    bs[1].disabled=(i<=0&&window.pageYOffset<40);
    bs[2].disabled=inQ||(i>=L.length-1);}
  function tick(){if(!raf)raf=requestAnimationFrame(paint);}
  window.addEventListener('scroll',tick,{passive:true});
  window.addEventListener('resize',tick);
  document.addEventListener('click',function(){setTimeout(tick,350);},true);
  setInterval(tick,900);
  if(document.readyState!=='loading')tick();
  else document.addEventListener('DOMContentLoaded',tick);
})();


/* ══════ USAGE_V1617 學生在哪裡待最久 ══════
   Quinn：「還是看不到他們做了哪個部分最多」。
   每 10 秒看一次學生現在在哪一頁（首頁、課程的哪一課哪一段、練習、作業…），
   畫面開著而且 90 秒內有動（滑、點、打字）才算時間，放著不動、切到別的分頁都不算。
   存在自己的 __progress 那一筆的 usage 欄位：{ 'YYYY-MM-DD': { a:{地方:秒}, l:{課id:秒} } }，
   只留最近 60 天。每 2 分鐘寫一次，關掉或切走時再補一次。 */
(function(){
  'use strict';
  var STEP=10,IDLE=90000,last=Date.now(),U=null,dirty=false,lastSave=0;
  ['pointerdown','keydown','scroll','touchstart','mousemove','wheel'].forEach(function(ev){
    window.addEventListener(ev,function(){last=Date.now();},{passive:true,capture:true});});
  function day(){var d=new Date();return d.getFullYear()+'-'+('0'+(d.getMonth()+1)).slice(-2)+'-'+('0'+d.getDate()).slice(-2);}
  function clean(t){return String(t||'').replace(/[\u{1F300}-\u{1FAFF}☀-➿️]/gu,'').replace(/\s+/g,' ').trim().slice(0,24);}
  var who=null;
  function load(){if(S.me&&S.me.id!==who){U=null;who=S.me.id;}if(U)return U;try{var p=(S.results||[]).find(function(x){return x&&x.lesson_id==='__progress';});
    U=(p&&p.usage&&typeof p.usage==='object')?JSON.parse(JSON.stringify(p.usage)):{};}catch(e){U={};}return U;}
  function where(){
    var scr=document.getElementById('screen'),md=scr&&scr.dataset?scr.dataset.mode:'';
    if(md==='live'||md==='lqp')return {a:'即時比賽'};
    if(md==='mist')return {a:'錯題複習'};
    var ps=S.practiceSet;
    if(ps){var m={lesson:'練習・課文練習',vocab:'練習・生詞',wrong:'練習・錯題'}[ps.mode]||('練習・'+clean(ps.title||ps.mode||''));
      return {a:m,l:ps.lessonId||null};}
    var nav=document.querySelector('#snav button.on');var base=clean(nav?nav.textContent.replace(/\d+$/,''):(S.section||''))||'其他';
    if(S.section==='content'){
      var card=null,best=null,mid=innerHeight/2,bd=1e9;
      document.querySelectorAll('details.ls-card[open]').forEach(function(c){card=card||c;});
      document.querySelectorAll('details.ls-card[open] details.ls-sec[open]').forEach(function(sx){
        var r=sx.getBoundingClientRect();if(r.bottom<0||r.top>innerHeight)return;
        var d=(r.top<=mid&&r.bottom>=mid)?0:Math.min(Math.abs(r.top-mid),Math.abs(r.bottom-mid));
        if(d<bd){bd=d;best=sx;}});
      if(best){var c2=best.closest('details.ls-card');var sm=best.querySelector('summary');
        return {a:'課程・'+(clean(sm&&sm.textContent)||'內容'),l:c2?c2.getAttribute('data-lslid'):null};}
      if(card)return {a:'課程・看課',l:card.getAttribute('data-lslid')};
      return {a:'課程・列表'};}
    return {a:base};}
  function tick(){
    try{if(typeof S==='undefined'||!S.me||document.hidden||Date.now()-last>IDLE)return;
      var w=where();if(!w||!w.a)return;
      var u=load(),k=day();u[k]=u[k]||{a:{},l:{}};
      u[k].a[w.a]=(u[k].a[w.a]||0)+STEP;
      if(w.l){u[k].l[w.l]=(u[k].l[w.l]||0)+STEP;}
      dirty=true;if(Date.now()-lastSave>120000)save();}catch(e){}}
  function save(){
    try{if(!dirty||typeof S==='undefined'||!S.me||typeof DB==='undefined')return;
      var u=load();var ks=Object.keys(u).sort();while(ks.length>60){delete u[ks.shift()];}
      dirty=false;lastSave=Date.now();
      DB.upsertResult('__progress',S.me.id,{uid:myUid(),usage:u}).catch(function(){dirty=true;});}catch(e){}}
  setInterval(tick,STEP*1000);
  document.addEventListener('visibilitychange',function(){if(document.hidden)save();});
  window.addEventListener('pagehide',save);
})();

/* CLSENT_V1618 ② 點詞看註解：有註解的詞畫底線，點一下跳出解釋 */
(function(){
  function mark(el){
    if(el.__gw)return;el.__gw=1;let gw={};try{gw=JSON.parse(el.getAttribute('data-clgw')||'{}');}catch(e){}
    const heads=Object.keys(gw).filter(h=>h&&[...h].length<=12).sort((a,b)=>b.length-a.length);if(!heads.length)return;
    /* 字被拆在好幾個 span 裡（人名、生詞），所以先把整行文字接起來找，再一段一段包起來 */
    const tw=document.createTreeWalker(el,NodeFilter.SHOW_TEXT,null);const nodes=[];let n,full='';
    while((n=tw.nextNode())){nodes.push({n,st:full.length});full+=n.nodeValue;}
    const taken=new Array(full.length).fill(false);const hits=[];
    heads.forEach(h=>{let k=full.indexOf(h);while(k>=0){let ok=true;for(let x=k;x<k+h.length;x++)if(taken[x]){ok=false;break;}
      if(ok){for(let x=k;x<k+h.length;x++)taken[x]=true;hits.push({s:k,e:k+h.length,h});}
      k=full.indexOf(h,k+h.length);}});
    hits.sort((a,b)=>b.s-a.s);
    hits.forEach(hit=>{for(let q=nodes.length-1;q>=0;q--){const o=nodes[q];const len=o.n.nodeValue.length;const a=Math.max(hit.s,o.st),b=Math.min(hit.e,o.st+len);
      if(a>=b)continue;let tn=o.n;const ls=a-o.st,le=b-o.st;
      const after=tn.splitText(le);const mid=tn.splitText(ls);
      const sp=document.createElement('span');sp.className='cl-gw';sp.setAttribute('data-g',hit.h);
      mid.parentNode.insertBefore(sp,mid);sp.appendChild(mid);}});}
  function scan(){document.querySelectorAll('.cl-orig[data-clgw]').forEach(mark);}
  try{new MutationObserver(()=>{clearTimeout(scan._t);scan._t=setTimeout(scan,80);}).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}
  let pop=null;function close(){if(pop){pop.remove();pop=null;}}
  document.addEventListener('click',function(e){
    const w=e.target&&e.target.closest&&e.target.closest('.cl-gw');
    if(!w){if(pop&&!(e.target.closest&&e.target.closest('.cl-gpop')))close();return;}
    e.preventDefault();e.stopPropagation();close();
    const host=w.closest('.cl-orig');let gw={};try{gw=JSON.parse(host.getAttribute('data-clgw')||'{}');}catch(_){}
    const g=gw[w.getAttribute('data-g')];if(!g)return;
    pop=document.createElement('div');pop.className='cl-gpop';
    pop.innerHTML='<b>'+esc(w.getAttribute('data-g'))+'</b>'+(g.py?('<span class="cl-gp">（'+esc(g.py)+'）</span>'):'')+'<div>'+esc(g.b)+'</div>';
    document.body.appendChild(pop);const r=w.getBoundingClientRect();const W=Math.min(320,innerWidth-16);pop.style.width=W+'px';
    let x=Math.min(Math.max(8,r.left+r.width/2-W/2),innerWidth-W-8);let y=r.bottom+6;
    if(y+pop.offsetHeight>innerHeight-8)y=Math.max(8,r.top-pop.offsetHeight-6);
    pop.style.left=x+'px';pop.style.top=y+'px';},true);
  window.addEventListener('scroll',close,{passive:true});
})();

/* CLBOX_V1620 翻譯／筆記格子：至少三行，字多了自己長高 */
(function(){function fit(t){if(!t||!t.classList||!t.classList.contains('cl-st-in'))return;t.style.height='auto';t.style.height=Math.max(96,t.scrollHeight+2)+'px';}
  document.addEventListener('input',e=>fit(e.target),true);
  try{new MutationObserver(()=>{document.querySelectorAll('textarea.cl-st-in:not([data-fit])').forEach(t=>{t.setAttribute('data-fit','1');fit(t);});}).observe(document.documentElement,{childList:true,subtree:true});}catch(e){}})();

/* CLPARA_V1621 點上面的段落號碼：打開那一段並捲過去；段落開關記住 */
H.clParaGo=function(id){const p=String(id).split('::');const el=document.getElementById('clp-'+p[0]+'-'+p[1]);if(!el)return;
  el.open=true;S.clParaOpen=S.clParaOpen||{};S.clParaOpen[p[0]+'::'+p[1]]=true;
  const top=el.getBoundingClientRect().top+window.scrollY-90;window.scrollTo({top:Math.max(0,top),behavior:'smooth'});};
document.addEventListener('toggle',function(e){const d=e.target;if(!d||!d.classList||!d.classList.contains('cl-para'))return;
  S.clParaOpen=S.clParaOpen||{};S.clParaOpen[d.getAttribute('data-k')]=d.open;},true);

/* ══════ FREEHW_V1631 回家作業（學生端） ══════
   Quinn：「能不能開一個作業區，就是『依照老師指定的作業，請回答』」。
   老師在後台「＋ 指派作業 → 📝 回家作業」出一份（lessons 裡 kind:'freehw'），
   學生這裡可以打字、拍照上傳、錄音，作答存成 results 裡 kind:'fhw' 的一筆（一份作業一筆）。
   還沒送出之前會自動先存（status:'draft'）；按「送出給老師」才是 'submitted'，老師批完是 'reviewed'。
   照片放 Storage 的 uploads/<uid>/、錄音放 speech/，跟現有的檔案上傳、口說同一條路。 */
function fhHas(t,m){return !Array.isArray(t&&t.modes)||!t.modes.length||t.modes.indexOf(m)>=0;}/* FHMODE_V1648 */
function fhMine(){return (S.freeTasks||[]).filter(t=>t&&!t.deleted_at&&assignedToMe(t));}
function fhDocOf(tid){return (S.fhws||[]).find(x=>x&&x.fh_task===tid)||null;}
const FHL=(z,c,e,v)=>LT({zh:z,cn:c,en:e,vi:v});
function fhDefPrompt(){return FHL('依照老師指定的作業，請回答。','依照老师指定的作业，请回答。','Please answer according to the homework your teacher assigned.','Hãy làm theo bài tập giáo viên đã giao và trả lời.');}
function fhStatLab(d){const st=d?d.status:'';
  if(st==='reviewed')return ['badge-ok',FHL('老師已批改','老师已批改','Reviewed','Giáo viên đã chấm')];
  if(st==='submitted')return ['badge-pending',FHL('已送出','已送出','Submitted','Đã nộp')];
  return null;}
function fhListHtml(){
  if(S.preview)return '';
  const ts=fhMine().sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));
  if(!ts.length)return '';
  return '<div class="lesson-label" style="margin-top:6px">📝 '+esc(FHL('回家作業','回家作业','Homework','Bài tập về nhà'))+'</div><div class="quiz-list">'
    +ts.map(t=>{const d=fhDocOf(t.id);const sl=fhStatLab(d);const di=sl?null:dueInfo(t.due_date);
      const sub=String(t.prompt||'').trim()||fhDefPrompt();
      return '<div class="quiz-card'+(d&&d.status==='reviewed'?' done':'')+'" data-act="startFhw" data-id="'+esc(t.id)+'">'
        +'<span class="quiz-ic">📝</span><div style="flex:1;min-width:0"><b>'+esc(t.title||FHL('回家作業','回家作业','Homework','Bài tập về nhà'))+'</b>'
        +'<div class="muted fh-sub">'+esc(sub.length>40?sub.slice(0,40)+'…':sub)+(t.due_date?('　📅 '+esc(t.due_date)):'')+'</div></div>'
        +(sl?('<span class="badge '+sl[0]+'">'+esc(sl[1])+'</span>'):(di?('<span class="badge '+esc(di.cls)+'">'+esc(di.label)+'</span>'):('<span class="badge badge-soon">'+esc(FHL('未完成','未完成','To do','Chưa làm'))+'</span>')))
        +'</div>';}).join('')+'</div>';}
let FH=null;/* 正在寫的那一份：{tid,text,photos,audios,dirty,busy} */
let FHMR=null,FHT=null;
H.startFhw=(id)=>{const t=(S.freeTasks||[]).find(x=>x&&x.id===id);if(!t)return;
  const d=fhDocOf(id);
  FH={tid:id,text:(d&&d.text)||'',photos:((d&&d.photos)||[]).slice(),audios:((d&&d.audios)||[]).slice(),dirty:false,busy:0};
  S.section='fhw';$('#screen').dataset.mode='';window.scrollTo(0,0);renderSection();};
function renderFhw(){
  const t=FH&&(S.freeTasks||[]).find(x=>x&&x.id===FH.tid);
  if(!t){S.section='work';renderWork();return;}
  const d=fhDocOf(t.id);const st=d?d.status:'';
  const sent=(st==='submitted'||st==='reviewed');
  const L=FHL;
  const back='<button class="btn btn-sm btn-ghost" data-act="section" data-id="work">← '+esc(L('我的作業','我的作业','My homework','Bài tập của tôi'))+'</button>';
  const fb=(st==='reviewed'||(d&&d.comment))&&d&&String(d.comment||'').trim()
    ?'<div class="fh-fb"><div class="fh-fbh">💬 '+esc(L('老師的回饋','老师的反馈','Teacher feedback','Nhận xét của giáo viên'))+'</div><div class="fh-fbb">'+esc(d.comment)+'</div></div>':'';
  const stLine=sent?('<div class="fh-st">✅ '+esc(st==='reviewed'?L('老師已批改','老师已批改','Reviewed by your teacher','Giáo viên đã chấm'):L('已送出給老師','已送出给老师','Sent to your teacher','Đã nộp cho giáo viên'))
      +(d.submitted_at?('　'+esc(String(d.submitted_at).slice(0,16).replace('T',' '))):'')
      +'<div class="hint">'+esc(L('還可以修改，改完再按一次送出。','还可以修改，改完再按一次送出。','You can still edit it and send again.','Vẫn có thể sửa, sửa xong bấm gửi lại.'))+'</div></div>'):'';
  const ph=FH.photos.map((x,i)=>'<div class="fh-pt"><a href="'+esc(x.url)+'" target="_blank" rel="noopener"><img src="'+esc(x.url)+'" alt=""></a><button type="button" class="fh-x" data-act="fhDelPhoto" data-id="'+i+'" aria-label="刪除">×</button></div>').join('');
  const au=FH.audios.map((x,i)=>'<div class="fh-au"><span class="fh-an">'+(i+1)+'</span><audio controls preload="none" src="'+esc(x.url)+'"></audio><button type="button" class="fh-x" data-act="fhDelAudio" data-id="'+i+'" aria-label="刪除">×</button></div>').join('');
  const rec=FHMR&&FHMR.state==='recording';
  $('#screen').innerHTML='<div class="fh-wrap">'+back
    +'<div class="pg-h"><h2>📝 '+esc(t.title||L('回家作業','回家作业','Homework','Bài tập về nhà'))+'</h2></div>'
    +(t.due_date?('<div class="muted" style="margin:-6px 0 10px">📅 '+esc(L('截止','截止','Due','Hạn nộp'))+' '+esc(t.due_date)+'</div>'):'')
    +'<div class="fh-q">'+esc(String(t.prompt||'').trim()||fhDefPrompt())+'</div>'
    +fb+stLine
    /* FHMODE_V1648 老師選的交法才出現（舊作業沒有 modes＝三種都有） */
    +(fhHas(t,'text')?'<div class="fh-sec"><div class="fh-h">✏️ '+esc(L('打字回答','打字回答','Type your answer','Gõ câu trả lời'))+'</div>'
    +'<textarea id="fh-text" class="fh-ta" rows="6" placeholder="'+esc(L('在這裡寫你的答案…','在这里写你的答案…','Write your answer here…','Viết câu trả lời ở đây…'))+'">'+esc(FH.text)+'</textarea></div>':'')
    +(fhHas(t,'photo')?'<div class="fh-sec"><div class="fh-h">📷 '+esc(L('拍照上傳','拍照上传','Photos','Ảnh'))+(FH.photos.length?(' <span class="muted">'+FH.photos.length+'</span>'):'')+'</div>'
    +(ph?('<div class="fh-phs">'+ph+'</div>'):'')
    +'<label class="btn fh-pick">📷 '+esc(L('拍照／選照片','拍照／选照片','Take / choose photos','Chụp / chọn ảnh'))+'<input id="fh-file" type="file" accept="image/*" multiple style="display:none"></label></div>':'')
    +(fhHas(t,'audio')?'<div class="fh-sec"><div class="fh-h">🎙 '+esc(L('錄音','录音','Voice recording','Ghi âm'))+(FH.audios.length?(' <span class="muted">'+FH.audios.length+'</span>'):'')+'</div>'
    +au
    +'<button type="button" class="btn fh-rec'+(rec?' on':'')+'" data-act="fhRec">'+(rec?('⏹ '+esc(L('停止錄音','停止录音','Stop','Dừng'))):('🎙 '+esc(L('開始錄音','开始录音','Start recording','Bắt đầu ghi âm'))))+'</button></div>':'')
    +'<div class="fh-busy" id="fh-busy">'+(FH.busy?esc(L('上傳中…','上传中…','Uploading…','Đang tải lên…')):'')+'</div>'
    +'<button type="button" class="btn btn-primary fh-send" data-act="fhSend">📤 '+esc(sent?L('修改後再送出','修改后再送出','Send again','Gửi lại'):L('送出給老師','送出给老师','Send to teacher','Nộp cho giáo viên'))+'</button>'
    +(sent?'':'<div class="hint" style="text-align:center;margin-top:6px">'+esc(L('還沒送出前會自動先存起來。','还没送出前会自动先存起来。','Your work is saved automatically until you send it.','Bài sẽ được tự lưu cho đến khi bạn nộp.'))+'</div>')
    +'</div>';
  const ta=document.getElementById('fh-text');
  if(ta)ta.addEventListener('input',()=>{FH.text=ta.value;FH.dirty=true;fhAutosave();});
  const fi=document.getElementById('fh-file');
  if(fi)fi.addEventListener('change',()=>{const fs=[].slice.call(fi.files||[]);fi.value='';fhAddPhotos(fs);});
}
function fhBusy(n){if(!FH)return;FH.busy=Math.max(0,FH.busy+n);const b=document.getElementById('fh-busy');
  if(b)b.textContent=FH.busy?FHL('上傳中…','上传中…','Uploading…','Đang tải lên…'):'';
  const s=document.querySelector('[data-act="fhSend"]');if(s)s.disabled=!!FH.busy;}
/* 手機照片常常 4、5 MB，先縮成長邊 1600 的 JPEG 再傳；縮不了就傳原檔 */
function fhShrink(file){return new Promise(res=>{
  try{if(!/^image\//.test(file.type||'')||/gif/.test(file.type)){res(file);return;}
    const url=URL.createObjectURL(file);const img=new Image();
    img.onload=()=>{try{const m=1600,k=Math.min(1,m/Math.max(img.width,img.height));
      const c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);
      c.getContext('2d').drawImage(img,0,0,c.width,c.height);URL.revokeObjectURL(url);
      c.toBlob(b=>res(b&&b.size<file.size?b:file),'image/jpeg',0.85);}catch(e){res(file);}};
    img.onerror=()=>{URL.revokeObjectURL(url);res(file);};img.src=url;}catch(e){res(file);}});}
async function fhAddPhotos(files){
  if(!FH||!files.length)return;
  const uid=myUid();if(!uid||!(window.firebase&&firebase.storage)){toast(FHL('上傳失敗，請重新登入再試','上传失败，请重新登入再试','Upload failed — please sign in again','Tải lên lỗi — vui lòng đăng nhập lại'));return;}
  const tid=FH.tid;fhBusy(1);let ok=0,bad=0;
  for(let i=0;i<files.length;i++){
    try{const b=await fhShrink(files[i]);
      const ref=firebase.storage().ref('uploads/'+uid+'/fhw_'+tid+'_'+Date.now()+'_'+i+'.jpg');
      await ref.put(b,{contentType:b.type||'image/jpeg'});const url=await ref.getDownloadURL();
      if(FH&&FH.tid===tid){FH.photos.push({url:url,path:ref.fullPath});ok++;}}catch(e){bad++;}}
  fhBusy(-1);
  if(bad)toast(FHL('有 '+bad+' 張沒傳上去，請再試一次','有 '+bad+' 张没传上去，请再试一次',bad+' photo(s) failed — please try again','Có '+bad+' ảnh lỗi — thử lại nhé'));
  if(ok&&FH&&FH.tid===tid){FH.dirty=true;await fhPersist(false);renderFhw();}}
H.fhDelPhoto=(i)=>{if(!FH)return;FH.photos.splice(Number(i),1);FH.dirty=true;fhPersist(false);renderFhw();};
H.fhDelAudio=(i)=>{if(!FH)return;FH.audios.splice(Number(i),1);FH.dirty=true;fhPersist(false);renderFhw();};
H.fhRec=async()=>{
  if(FHMR&&FHMR.state==='recording'){FHMR.stop();return;}
  if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia&&window.MediaRecorder)){toast(FHL('無法使用麥克風，請允許權限','无法使用麦克风，请允许权限','Cannot use the microphone — please allow it','Không dùng được micro — vui lòng cho phép'));return;}
  let stream;try{stream=await navigator.mediaDevices.getUserMedia({audio:true});}catch(e){toast(FHL('無法使用麥克風，請允許權限','无法使用麦克风，请允许权限','Cannot use the microphone — please allow it','Không dùng được micro — vui lòng cho phép'));return;}
  const chunks=[];const tid=FH&&FH.tid;
  FHMR=new MediaRecorder(stream);
  FHMR.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
  FHMR.onstop=async()=>{try{stream.getTracks().forEach(x=>x.stop());}catch(e){}
    const blob=new Blob(chunks,{type:(FHMR&&FHMR.mimeType)||'audio/webm'});FHMR=null;
    if(!FH||FH.tid!==tid){return;}
    renderFhw();
    if(!blob.size)return;
    fhBusy(1);
    try{const url=await uploadSpeak(blob,'fhw_'+tid);FH.audios.push({url:url});FH.dirty=true;await fhPersist(false);}
    catch(e){toast(FHL('錄音上傳失敗，請再錄一次','录音上传失败，请再录一次','Upload failed — please record again','Tải lên lỗi — ghi lại nhé'));}
    fhBusy(-1);renderFhw();};
  FHMR.start();renderFhw();};
function fhAutosave(){clearTimeout(FHT);FHT=setTimeout(()=>{fhPersist(false);},2500);}
/* 存一次。submit=true 是按了「送出給老師」；false 是自動存：
   還沒送出過就存成 draft；已經送出過的，只記下照片／錄音（不然傳了會不見），狀態不動 */
async function fhPersist(submit){
  if(!FH||S.preview)return false;
  const tid=FH.tid;const d=fhDocOf(tid);const st=d?d.status:'';
  const ts=now();
  const patch={text:String(FH.text||''),photos:FH.photos.slice(),audios:FH.audios.slice(),updated_at:ts};
  if(submit){patch.status='submitted';patch.submitted_at=ts;}
  else if(!st||st==='draft')patch.status='draft';
  try{
    if(d&&d.id){await DB.update('results',d.id,patch);Object.assign(d,patch);}
    else{const doc=await DB.insert('results',Object.assign({kind:'fhw',fh_task:tid,uid:myUid(),student_id:(S.me||{}).id,student_name:(S.me||{}).name||'',created_at:ts},patch));
      (S.fhws=S.fhws||[]).push(doc);}
    FH.dirty=false;return true;
  }catch(e){if(submit)toast(FHL('送出失敗：','送出失败：','Send failed: ','Gửi lỗi: ')+((e&&e.message)||e));return false;}}
H.fhSend=async(_,b)=>{
  if(!FH)return;if(FH.busy){toast(FHL('還在上傳，等一下再送出','还在上传，等一下再送出','Still uploading — please wait','Đang tải lên — đợi chút nhé'));return;}
  const ta=document.getElementById('fh-text');if(ta)FH.text=ta.value;
  if(!String(FH.text||'').trim()&&!FH.photos.length&&!FH.audios.length){toast(FHL('先寫一點、拍照或錄音再送出','先写一点、拍照或录音再送出','Type, add a photo or record something first','Hãy viết, thêm ảnh hoặc ghi âm trước'));return;}
  clearTimeout(FHT);
  if(b){b.disabled=true;b.textContent=FHL('送出中…','送出中…','Sending…','Đang gửi…');}
  const ok=await fhPersist(true);
  if(ok){toast('✅ '+FHL('已送出給老師','已送出给老师','Sent to your teacher','Đã nộp cho giáo viên'));renderFhw();}
  else if(b){b.disabled=false;b.textContent='📤 '+FHL('送出給老師','送出给老师','Send to teacher','Nộp cho giáo viên');}};
/* ══════ FREEHW_V1631 end ══════ */

/* ══════ HWNOTIFY_V1634 學生交作業 → 寄信通知老師 ══════
   Quinn：「學生如果送出作業給我，要幫我跳通知到手機或是信箱」。
   官網報名通知本來就用 EmailJS（設定 › 官網內容 › 📧 有人報名時通知我），這裡用同一組設定，
   範本用「自動回覆」那一個（它只有 subject／message 兩個欄位，通用），收件人是「收通知的 Email」。
   手機裝 Gmail App 就會跳通知。
   做法：不去改每一種作業的送出程式，而是在 DB 這一層看：寫進 results 的資料 status 變成
   submitted（送出）／pending、done（課文練習做完），就寄一封。同一份作業 10 分鐘內只寄一次。
   設定裡「學生交作業時通知我」填「關」就不寄。 */
(function(){
  if(!window.DB)return;
  const SKIP={review:1,act:1,mistake:1,note:1,annot:1,wt:1,hanzi:1,leavereq:1,lqp:1};
  const KL={undefined:'課文練習',wb:'作業簿',gprac:'語法練習',discussion:'問題與討論',sentence:'造句',shadow:'逐句跟讀',hwv:'手寫',fhw:'回家作業'};
  let EJ=null;
  function loadEJ(){if(EJ)return EJ;EJ=new Promise((res,rej)=>{if(window.emailjs){res();return;}
    const s=document.createElement('script');s.src='https://cdn.jsdelivr.net/npm/@emailjs/browser@4/dist/email.min.js';
    s.onload=res;s.onerror=()=>{EJ=null;rej();};document.head.appendChild(s);});return EJ;}
  function titleOf(d){try{
    const L=(id)=>{const l=(S.lessons||[]).find(x=>x&&x.id===id);return l?(typeof lesTitle==='function'?lesTitle(l):(l.title||'')):'';};
    if(d.kind==='upload')return (d._area||'')+'（'+(d._up||1)+' 個檔案）';
    if(d.kind==='fhw'){const t=(S.freeTasks||[]).find(x=>x&&x.id===d.fh_task);return (t&&t.title)||'';}
    if(d.kind==='wb'){const w=(S.workbooks||[]).find(x=>x&&x.id===d.wb_lesson);return (w&&w.title)||'';}
    return L(d.gprac_lesson||d.disc_lesson||d.sent_lesson||d.shadow_lesson||d.hwv_lesson||d.lesson_id)||'';}catch(e){return '';}}
  async function notify(d){
    try{
      if(S.preview||S.tryMode||!S.me)return;
      const site=S.site||{};
      if(/^(關|关|off|no|0)$/i.test(String(site.hw_notify||'').trim()))return;
      const pub=site.emailjs_public,svc=site.emailjs_service,tpl=site.emailjs_template||site.emailjs_reply_template,to=site.notify_email;/* MAILTPL_V1665 「自動回覆」範本 ID 在 EmailJS 找不到，交作業通知從來沒寄出去過；改用「報名通知」範本 */
      if(!pub||!svc||!tpl||!to)return;
      if(SKIP[d.kind])return;
      const lid=String(d.lesson_id||'');if(lid==='__progress'||lid==='__review')return;
      const st=d.status;if(!(st==='submitted'||st==='pending'||st==='done'))return;
      const kind=KL[d.kind]||'作業';const title=titleOf(d);
      const key='hwn_'+(d.kind||'les')+'_'+(d.fh_task||d.wb_lesson||d.gprac_lesson||d.disc_lesson||d.sent_lesson||d.shadow_lesson||d.hwv_lesson||lid);
      try{const last=Number(localStorage.getItem(key)||0);if(Date.now()-last<600000)return;localStorage.setItem(key,String(Date.now()));}catch(e){}
      const name=(S.me&&S.me.name)||'學生';
      const tm=new Date().toLocaleString('zh-TW',{hour12:false});
      await loadEJ();window.emailjs.init({publicKey:pub});
      await window.emailjs.send(svc,tpl,{to_email:to,to_name:'老師',from_name:'📥 '+name+' 交作業',email:'',line:'',phone:'',level:kind,goal:title||'',
        subject:'📥 '+name+' 交了'+kind+(title?('：'+title):''),
        message:name+' 剛剛交了作業。\n\n種類：'+kind+(title?('\n內容：'+title):'')+'\n時間：'+tm
          +'\n\n去批改：'+location.origin+'/teacher.html?tab=grades'});
    }catch(e){/* 通知寄不出去不影響學生交作業 */}}
  const _ins=DB.insert.bind(DB),_upd=DB.update.bind(DB),_ups=DB.upsertResult.bind(DB);
  DB.insert=async function(table,obj){const r=await _ins(table,obj);
    try{if(table==='results'&&obj)notify(Object.assign({},obj));
      else if(table==='uploads'&&obj)notifyUp(obj);}catch(e){}return r;};
  DB.update=async function(table,id,patch){const r=await _upd(table,id,patch);
    try{if(table==='results'&&patch&&patch.status){const ex=[].concat(S.fhws||[],S.wbDocs||[],S.discussions||[],S.gpracs||[],S.sentences||[],S.shadows||[],S.hwvs||[],S.results||[]).find(x=>x&&x.id===id)||{};
      notify(Object.assign({},ex,patch));}}catch(e){}return r;};
  DB.upsertResult=async function(lesson_id,student_id,patch){const r=await _ups(lesson_id,student_id,patch);
    try{if(patch&&patch.status)notify(Object.assign({lesson_id:lesson_id},patch));}catch(e){}return r;};
  /* 檔案上傳區：一次送好幾個檔，只寄一封 */
  let upT=null,upN=0,upArea='';
  function notifyUp(o){upN++;upArea=o.area_name||upArea;clearTimeout(upT);upT=setTimeout(()=>{
    const n=upN;upN=0;notify({kind:'upload',lesson_id:'__upload_'+(o.area_id||''),status:'submitted',_up:n,_area:upArea});},4000);}
  KL.upload='上傳檔案';
})();
/* ══════ HWNOTIFY_V1634 end ══════ */

/* PAYPROOF_V2046 Quinn：「越南帳戶，就是學生轉帳後直接提供他們的轉帳成功截圖畫面」
   學生在「我的資料」按「我已轉帳」→ 填金額、日期、上傳截圖 → 存成 results 的 kind:'payproof'（跟請假申請同一個地方，規則不用改）
   老師後台確認後，才會真的記進繳費記錄；學生這裡看得到「等老師確認／已收款／退回」。 */
function ppMine(){return (S.payproofs||[]).filter(x=>x&&!x.deleted_at).slice().sort((a,b)=>String(b.created_at||'').localeCompare(String(a.created_at||'')));}
function ppDefCur(){const a=String((S.me&&S.me.pay_acct)||'').trim();
  if(a==='vn')return 'VND';if(a==='tw')return 'TWD';
  try{return myCur();}catch(e){return 'TWD';}}
function ppAmtStr(r){const v=Number(r.amount)||0;const c=r.currency||'TWD';
  return c==='VND'?(v.toLocaleString('en-US')+' VND'):((({TWD:'NT$',USD:'US$'})[c]||'')+v.toLocaleString('en-US'));}
function ppCardHtml(){
  if(S.preview||!S.me)return '';
  const acct=String((S.me.pay_acct||'')).trim();
  const list=ppMine();
  if(!acct&&!list.length)return '';
  const L=x=>esc(LT(x));
  const pill=r=>{const st=r.status||'new';
    if(st==='ok')return '<span style="background:#E6F4EC;color:#1F6A54;border-radius:999px;padding:2px 9px;font-size:12px;font-weight:700">'+L({zh:'✅ 已收款',cn:'✅ 已收款',en:'✅ Received',vi:'✅ Đã nhận'})+'</span>';
    if(st==='no')return '<span style="background:#FBEAEA;color:#A33227;border-radius:999px;padding:2px 9px;font-size:12px;font-weight:700">'+L({zh:'↩ 退回',cn:'↩ 退回',en:'↩ Returned',vi:'↩ Bị trả lại'})+'</span>';
    return '<span style="background:#E8EFF7;color:#1E4C86;border-radius:999px;padding:2px 9px;font-size:12px;font-weight:700">'+L({zh:'⏳ 等老師確認',cn:'⏳ 等老师确认',en:'⏳ Waiting for teacher',vi:'⏳ Chờ giáo viên xác nhận'})+'</span>';};
  const rows=list.slice(0,6).map(r=>'<div style="display:flex;gap:10px;align-items:center;padding:8px 0;border-top:1px solid #EEF2F7">'
    +(r.img?'<img src="'+esc(r.img)+'" alt="" data-act="ppZoom" data-id="'+esc(r.id)+'" style="width:44px;height:44px;object-fit:cover;border-radius:8px;border:1px solid #DCE5F0;cursor:zoom-in">':'')
    +'<div style="flex:1;min-width:0"><div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><b>'+esc(ppAmtStr(r))+'</b>'+pill(r)+'</div>'
    +'<div style="font-size:12.5px;color:#5B6B80">'+esc(r.paid_on||String(r.created_at||'').slice(0,10))+(r.note?('・'+esc(r.note)):'')+'</div>'
    +((r.status==='no'&&r.reply)?('<div style="font-size:12.5px;color:#A33227">'+L({zh:'老師：',cn:'老师：',en:'Teacher: ',vi:'Giáo viên: '})+esc(r.reply)+'</div>'):'')
    +'</div></div>').join('');
  return '<div class="ip-card"><div class="ip-h">📤 '+L({zh:'轉帳截圖',cn:'转帐截图',en:'Transfer receipt',vi:'Ảnh chuyển khoản'})+'</div>'
    +'<div style="font-size:13.5px;color:#5B6B80;line-height:1.6">'+L({zh:'轉帳完成後，上傳轉帳成功的截圖，老師確認後就會記進繳費記錄。',cn:'转帐完成后，上传转帐成功的截图，老师确认后就会记进缴费记录。',en:'After you transfer, upload a screenshot of the successful transfer. Your teacher will confirm it and record the payment.',vi:'Sau khi chuyển khoản, hãy tải lên ảnh chụp màn hình giao dịch thành công. Giáo viên xác nhận xong sẽ ghi vào lịch sử đóng học phí.'})+'</div>'
    +'<button type="button" class="btn" data-act="ppOpen" style="margin:10px 0 4px;width:100%;justify-content:center">📤 '+L({zh:'我已轉帳，上傳截圖',cn:'我已转帐，上传截图',en:'I have paid — upload screenshot',vi:'Tôi đã chuyển khoản — tải ảnh lên'})+'</button>'
    +rows+'</div>';}
H.ppZoom=(id)=>{const r=ppMine().find(x=>x.id===id);if(!r||!r.img)return;
  const z=document.createElement('div');z.style.cssText='position:fixed;inset:0;z-index:99999;background:rgba(10,20,40,.85);display:grid;place-items:center;padding:16px;cursor:zoom-out';
  z.innerHTML='<img src="'+esc(r.img)+'" alt="" style="max-width:100%;max-height:100%;border-radius:10px">';z.onclick=()=>z.remove();document.body.appendChild(z);};
let PP_FILE=null;
H.ppOpen=()=>{
  const L=x=>esc(LT(x));const cur=ppDefCur();
  let due='';try{const b=myBill();if(b&&b.due>0){due=String(myCur()==='VND'?Math.round(b.due*1000):b.due);}}catch(e){}
  PP_FILE=null;
  const ov=document.createElement('div');ov.id='pp-ov';
  ov.style.cssText='position:fixed;inset:0;z-index:9999;background:rgba(14,30,56,.5);display:flex;align-items:center;justify-content:center;padding:14px';
  const inp='width:100%;box-sizing:border-box;padding:10px 12px;border:1.5px solid #DCE5F0;border-radius:10px;font:inherit;font-size:16px';
  ov.innerHTML='<div style="background:#fff;border-radius:18px;max-width:440px;width:100%;max-height:92vh;overflow:auto;padding:18px 18px 14px;box-shadow:0 18px 50px rgba(0,0,0,.25)">'
    +'<div style="display:flex;align-items:center;margin-bottom:10px"><b style="font-size:18px;color:#1E4C86;flex:1">📤 '+L({zh:'上傳轉帳截圖',cn:'上传转帐截图',en:'Upload transfer screenshot',vi:'Tải ảnh chuyển khoản'})+'</b><button type="button" id="pp-x" style="all:unset;cursor:pointer;font-size:26px;color:#8E9CAF;padding:0 6px">×</button></div>'
    +'<label style="display:block;font-size:13.5px;color:#5B6B80;margin:8px 0 4px">'+L({zh:'轉帳截圖',cn:'转帐截图',en:'Screenshot',vi:'Ảnh chụp màn hình'})+'</label>'
    +'<label id="pp-pick" style="display:flex;align-items:center;justify-content:center;min-height:120px;border:2px dashed #C7D8EF;border-radius:12px;cursor:pointer;color:#1E4C86;background:#F5F8FC;text-align:center;padding:8px"><span id="pp-pv">📷 '+L({zh:'點這裡選圖片',cn:'点这里选图片',en:'Tap to choose an image',vi:'Bấm để chọn ảnh'})+'</span><input id="pp-file" type="file" accept="image/*" style="display:none"></label>'
    +'<div style="display:flex;gap:8px;margin-top:10px"><div style="flex:1"><label style="display:block;font-size:13.5px;color:#5B6B80;margin-bottom:4px">'+L({zh:'金額',cn:'金额',en:'Amount',vi:'Số tiền'})+'</label><input id="pp-amt" type="number" inputmode="decimal" min="0" value="'+esc(due)+'" style="'+inp+'"></div>'
    +'<div style="width:118px"><label style="display:block;font-size:13.5px;color:#5B6B80;margin-bottom:4px">'+L({zh:'幣別',cn:'币别',en:'Currency',vi:'Loại tiền'})+'</label><select id="pp-cur" style="'+inp+'"><option value="VND"'+(cur==='VND'?' selected':'')+'>VND</option><option value="TWD"'+(cur==='TWD'?' selected':'')+'>NT$</option><option value="USD"'+(cur==='USD'?' selected':'')+'>US$</option></select></div></div>'
    +'<div style="font-size:12px;color:#8E9CAF;margin-top:3px">'+L({zh:'越南盾請打完整金額，例如 1500000',cn:'越南盾请打完整金额，例如 1500000',en:'For VND, type the full amount, e.g. 1500000',vi:'Với VND, nhập đủ số tiền, ví dụ 1500000'})+'</div>'
    +'<label style="display:block;font-size:13.5px;color:#5B6B80;margin:10px 0 4px">'+L({zh:'轉帳日期',cn:'转帐日期',en:'Transfer date',vi:'Ngày chuyển'})+'</label><input id="pp-date" type="date" value="'+esc(_today())+'" style="'+inp+'">'
    +'<label style="display:block;font-size:13.5px;color:#5B6B80;margin:10px 0 4px">'+L({zh:'備註（選填）',cn:'备注（选填）',en:'Note (optional)',vi:'Ghi chú (không bắt buộc)'})+'</label><input id="pp-note" type="text" maxlength="120" placeholder="'+L({zh:'例如：12 月學費',cn:'例如：12 月学费',en:'e.g. December tuition',vi:'VD: học phí tháng 12'})+'" style="'+inp+'">'
    +'<div id="pp-err" style="color:#A33227;font-size:13px;min-height:18px;margin-top:8px"></div>'
    +'<button type="button" id="pp-send" class="btn btn-primary" style="width:100%;justify-content:center;margin-top:4px">'+L({zh:'送出給老師',cn:'送出给老师',en:'Send to teacher',vi:'Gửi cho giáo viên'})+'</button></div>';
  document.body.appendChild(ov);
  const close=()=>ov.remove();
  ov.querySelector('#pp-x').onclick=close;ov.addEventListener('click',e=>{if(e.target===ov)close();});
  ov.querySelector('#pp-file').onchange=e=>{const f=e.target.files&&e.target.files[0];if(!f)return;PP_FILE=f;
    const u=URL.createObjectURL(f);ov.querySelector('#pp-pv').innerHTML='<img src="'+u+'" alt="" style="max-width:100%;max-height:220px;border-radius:8px;display:block">';};
  ov.querySelector('#pp-send').onclick=()=>ppSend(ov);};
async function ppShrink(file,max,q){const bm=await createImageBitmap(file);const k=Math.min(1,max/Math.max(bm.width,bm.height));
  const c=document.createElement('canvas');c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);
  const g=c.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,c.width,c.height);g.drawImage(bm,0,0,c.width,c.height);
  return await new Promise(r=>c.toBlob(r,'image/jpeg',q));}
async function ppSend(ov){
  const L=x=>LT(x);const err=ov.querySelector('#pp-err'),btn=ov.querySelector('#pp-send');
  const amt=Number(ov.querySelector('#pp-amt').value);
  if(!PP_FILE){err.textContent=L({zh:'請先選轉帳截圖',cn:'请先选转帐截图',en:'Please choose the screenshot first',vi:'Vui lòng chọn ảnh trước'});return;}
  if(!(amt>0)){err.textContent=L({zh:'請填金額',cn:'请填金额',en:'Please enter the amount',vi:'Vui lòng nhập số tiền'});return;}
  btn.disabled=true;btn.textContent=L({zh:'上傳中…',cn:'上传中…',en:'Uploading…',vi:'Đang tải lên…'});err.textContent='';
  try{
    const uid=myUid()||'';let img='',path='';
    if(uid&&window.firebase&&firebase.storage){
      try{const b=await ppShrink(PP_FILE,1600,0.82);const ref=firebase.storage().ref('uploads/'+uid+'/payproof_'+Date.now()+'.jpg');
        await ref.put(b,{contentType:'image/jpeg'});img=await ref.getDownloadURL();path=ref.fullPath;}catch(e){img='';}}
    if(!img){const b=await ppShrink(PP_FILE,1000,0.6);img=await new Promise(r=>{const fr=new FileReader();fr.onload=()=>r(fr.result);fr.readAsDataURL(b);});
      if(img.length>900000)throw new Error(L({zh:'圖片太大',cn:'图片太大',en:'Image too large',vi:'Ảnh quá lớn'}));}
    const u=(S.me&&S.me.uid)||uid||'';
    await DB.insert('results',{kind:'payproof',uid:u,student_id:(S.me&&S.me.id)||'',student_name:(S.me&&S.me.name)||'',
      amount:amt,currency:ov.querySelector('#pp-cur').value,paid_on:ov.querySelector('#pp-date').value||_today(),
      note:String(ov.querySelector('#pp-note').value||'').trim(),img:img,img_path:path,status:'new',reply:'',created_at:new Date().toISOString()});
    const rAll=u?await DB.listWhere('results','uid',u):(await DB.list('results')).filter(x=>x.student_id===S.me.id);
    splitResults(rAll);ov.remove();
    toast(L({zh:'已送出，等老師確認',cn:'已送出，等老师确认',en:'Sent — waiting for your teacher to confirm',vi:'Đã gửi, chờ giáo viên xác nhận'}));
    try{renderSection();}catch(e){}
  }catch(e){btn.disabled=false;btn.textContent=L({zh:'送出給老師',cn:'送出给老师',en:'Send to teacher',vi:'Gửi cho giáo viên'});
    err.textContent=L({zh:'送出失敗：',cn:'送出失败：',en:'Failed: ',vi:'Không gửi được: '})+((e&&e.message)||e);}}
