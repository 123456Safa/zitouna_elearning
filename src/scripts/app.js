
(function() {
    // ==========================================
    // ÉTAT GLOBAL UNIFIÉ - VERSION FINALE AVEC TIMER ET PROGRESSION
    // ==========================================
    
    // Carousel
    let currentCarouselIndex = 0, totalCarouselSlides = 2;
    
    // Module 1 (Entrance)
    let currentStep = 1, totalSteps = 5;
    let cashCardState = 0, ribaCardState = 0;
    
    // Module Riba Training (ENRICHI)
    let ribaCurrentStep = 1, ribaTotalSteps = 6;
    let ribaDefCardState = 0, ribaTypesCardState = 0;
    let ribaDefExplored = false, ribaTypesExplored = false;
    let ribaNaseeahLampVisited = false;
    let isInRibaDashboard = false;
    let choiceMade = false;
    
    // Module Transition
    let currentTransStep = 1, totalTransSteps = 5;
    
    // Module Gharar Training
    let ghararCurrentStep = 1, ghararTotalSteps = 9;
    let ghararDefCardState = 0, ghararTypesCardState = 0;
    
    // Module Insurance & FAQ
    let insuranceCurrentStep = 1, insuranceTotalSteps = 3;
    let faqCurrentStep = 1, faqTotalSteps = 3;
    
    // Topic Bay' Al-Inah (Simulation)
    let currentInahStep = 1, totalInahSteps = 2;
    let simCurrentIndex = 0, simStarted = false, simCompleted = false, chatStepCompleted = false;
    
    // Topic Différence & Sharia
    let currentDiffStep = 1, totalDiffSteps = 6;
    let currentShariaStep = 1, totalShariaSteps = 6;
    let currentRibaBeyouStep = 1, totalRibaBeyouSteps = 6;
    
    // Contexte de retour
    let returnContext = 'module';
    
    // Scénarios de transactions
    let scenarioCurrentIndex = 0;
    let scenarioCorrectCount = 0;
    let scenarioCurrentStep = 'presentation';
    let scenarioUserImmediacy = "not-required";
    let scenarioUserEquality = "not-required";
    let scenarioInitialJudgment = null;

    // ==========================================
    // TIMER DU QUIZ
    // ==========================================
    let quizTimer = null;
    let quizTimeLeft = 0;
    const QUIZ_TIME_UNIT1 = 15;
    const QUIZ_TIME_UNIT2 = 20;
    const QUIZ_TIME_GHARAR = 20;

    function startQuizTimer(totalTime, quizType) {
        quizTimeLeft = totalTime;
        updateTimerDisplay(quizType);
        if (quizTimer) clearInterval(quizTimer);
        
        quizTimer = setInterval(() => {
            try {
                quizTimeLeft--;
                updateTimerDisplay(quizType);

                if (quizTimeLeft <= 0) {
                    clearInterval(quizTimer);
                    quizTimer = null;
                    if (quizType === 'unit1') submitQuizUnit1();
                    else if (quizType === 'unit2') submitQuizUnit2();
                    else if (quizType === 'gharar') submitQuizGharar();
                }
            } catch (err) {
                console.error('Erreur du minuteur de quiz (' + quizType + '):', err);
                clearInterval(quizTimer);
                quizTimer = null;
            }
        }, 1000);
    }

    function updateTimerDisplay(quizType) {
        let timerElement;
        if (quizType === 'unit1') timerElement = document.getElementById('quizTimerUnit1');
        else if (quizType === 'unit2') timerElement = document.getElementById('quizTimerUnit2');
        else if (quizType === 'gharar') timerElement = document.getElementById('quizTimerGharar');
        
        if (timerElement) {
            const minutes = Math.floor(quizTimeLeft / 60);
            const seconds = quizTimeLeft % 60;
            timerElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
            
            if (quizTimeLeft <= 5) {
                timerElement.classList.add('timer-warning');
            } else {
                timerElement.classList.remove('timer-warning');
            }
        }
    }

    function stopQuizTimer() {
        if (quizTimer) {
            clearInterval(quizTimer);
            quizTimer = null;
        }
    }

    // ==========================================
    // FONCTIONS UTILITAIRES
    // ==========================================
    
    function shuffleArray(array) {
        const shuffled = [...array];
        for (let i = shuffled.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
        }
        return shuffled;
    }

    function selectRandomQuestions(bank, count) {
        const shuffled = shuffleArray(bank);
        return shuffled.slice(0, Math.min(count, bank.length));
    }

    // ==========================================
    // DONNÉES
    // ==========================================
    
    const simMessages = [
        { sender: 'banker', name: 'صاحب المال 💰', text: 'أهلاً! 👋✨ سمعت أنك محتاج 100 ألف نقداً؟ 💵😏🔥', stage: 'intro' },
        { sender: 'client', name: 'المحتاج 😰', text: 'نعم، والله أنا في ضائقة مالية 😞💔💧. محتاج قرض بسرعة ⏰🔥🚨', stage: 'intro' },
        { sender: 'banker', name: 'صاحب المال 💰', text: 'قرض؟ لا لا.. الحرام 😇❌. لكن عندي لك حلال 100% وأضمن 💯✅', stage: 'intro' },
        { sender: 'client', name: 'المحتاج 😰', text: 'أهلاً وسهلاً 🤗🎉، تفضل 🎧👂.', stage: 'intro' },
        { sender: 'banker', name: 'صاحب المال 💰', text: 'شوف.. 👀🔍 سمعت إن عندك دراجة نارية؟ 🏍️💨💨 اللي كنت تركبها الأسبوع الماضي 🤔💭', stage: 'trap' },
        { sender: 'client', name: 'المحتاج 😰', text: 'إيوه، عندي دراجتي القديمة 🏍️⚡. ليش؟ 🤷‍♂️❓', stage: 'trap' },
        { sender: 'banker', name: 'صاحب المال 💰', text: 'تمام! 🤩 أنا بشتريها منك بـ 100 ألف نقداً 💵💵💵. اليوم! كاش في يدك 🤝', stage: 'trap' },
        { sender: 'client', name: 'المحتاج 😰', text: 'طيب.. 🤨💭 بس هذي دراجتي الوحيدة 🏍️💔😢. كيف أروح وأجي بدونها؟ 🚶‍♂️😕🌧️', stage: 'trap' },
        { sender: 'banker', name: 'صاحب المال 💰', text: 'سهلة! 😎 أنا بعد ما أشتريها منك 🛒📦، أبيعك إياها مرة ثانية بالتقسيط 📝. على سنتين بـ 120 ألف 📊', stage: 'trap' },
        { sender: 'client', name: 'المحتاج 😰', text: 'يعني أنا أبيعلَك دراجتي 🏍️، وبعدين أرجع أشتريها منك؟ 😳🤯', stage: 'trap' },
        { sender: 'banker', name: 'صاحب المال 💰', text: 'بالضبط! 👍 أنت الآن تبيعها لي بـ 100 ألف 💰، وتاخذ الفلوس 🤑💸💫. وبعد شوي أبيعها لك بالأجل بـ 120 ألف 📆💰. والدراجة تبقى عندك طول الوقت! 🏍️🏠 ما تتحرك من مكانها 😉', stage: 'trap' },
        { sender: 'banker', name: 'صاحب المال 💰', text: 'بس الفرق إنها مب قرض 🚫🏦❌، هذي بيعة وشراء حلال شرعاً 😂✅🕌. الورق كله سليم! 📄✍️📑', stage: 'trap' },
        { sender: 'client', name: 'المحتاج 😰', text: 'لحظة.. ⏸️🤔', stage: 'revelation' },
        { sender: 'banker', name: 'صاحب المال 💰', text: 'يا عمي المهم الغرض! 😅 أنت محتاج 100 ألف 😰🔥، وأنا أبي أربح 20 ألف 🤑💫. كله بالحلال ✅🕌، عندنا عقدين 📄📝: عقد بيع منك لي ➡️🤝، وعقد بيع مني لك ⬅️🤝', stage: 'trap' },
        { sender: 'client', name: 'المحتاج 😰', text: 'بس لففنا ودرنا على بعض؟ 🤦‍♂️💫🔄', stage: 'revelation' },
        { sender: 'scholar', name: 'الرقيب الشرعي ⚖️', text: '<strong>⛔🚫 هذه حيلة مكشوفة يا جماعة! 🚨</strong><br><br>هذا هو <strong>بيع العينة</strong> بعينه 👀🎯: سلعة لم تخرج حقيقة من ملك صاحبها 🏍️🔒، والغرض الحقيقي هو قرض بفائدة مقنّع 💸🎭.<br><br>📢 <strong>عن ابن عباس رضي الله عنهما</strong> أنه سُئل عن رجل باع من رجل حريرةً (ثوباً من حرير) بمئة درهم 💰، ثم اشتراها بخمسين 😱، فقال رضي الله عنه:<br><strong>"دراهمُ بدراهمِ متفاضلةٍ دخلت بينهما حريرةٌ"</strong> 🧵💸<br><br><em>💡 شرح الأثر: هذا بالضبط ما يحدث هنا! 🔄 الرجل دفع 100 ألف 💵 واسترد 120 ألف 💸، والدراجة 🏍️ مجرد غطاء شكلي لم يدخل في النية الحقيقية. ابن عباس رضي الله عنهما يفضح الحيلة مباشرة: المعاملة صورياً بيع وشراء، لكنها في الحقيقة قرض ربوي 💰➡️💸💰، دخلت السلعة بينهما لتبرير الزيادة فقط! 🎭❌</em><br><br>📝 <strong>ملاحظة ناقدة:</strong> الدراجة لم تغادر المرآب 🏍️🏠، ولم تُقبض حقيقة 🤝❌، ولم ينتفع بها المشتري الأول 🚫. مجرد حبر على ورق للالتفاف على الربا 📄🔄😈.', stage: 'verdict' }
    ];

    const scenarios = [
        { id: 1, proposition: "مزارع يبادل 100 كغ من التمر العادي بـ 70 كغ من التمر الممتاز.", title: "مبادلة التمر", icon: "🌴", sameGenre: true, correctInitial: "haram", difficulty: 1, defaultImmediacy: "required", defaultEquality: "not-required", correctImmediacy: "required", correctEquality: "required", successMsg: "أحسنت ! التمر بالتمر <strong>نفس الجنس</strong> = شرطان: <strong>الفورية مطلوبة</strong> + <strong>التساوي مطلوب</strong>. التفاضل ممنوع.", hintMsg: "التمر بالتمر نفس الجنس... تذكر أن التفاضل محرم" },
        { id: 2, proposition: "تسلم امرأة أساورها القديمة وتدفع مبلغًا إضافيًا للحصول على أساور جديدة.", title: "استبدال الذهب القديم بذهب جديد مع زيادة", icon: "💍", sameGenre: true, correctInitial: "haram", difficulty: 2, defaultImmediacy: "required", defaultEquality: "not-required", correctImmediacy: "required", correctEquality: "required", successMsg: "صحيح ! مبادلة الذهب بالذهب مع الزيادة <strong>ربا فضل</strong>. يجب التساوي في المقدار مع التقابض الفوري.", hintMsg: "الذهب بالذهب... الفورية صحيحة لكن ماذا عن التساوي؟" },
        { id: 3, proposition: "يتفق شخص مع مكتب صرافة على شراء يورو اليوم ويستلمه بعد يومين.", title: "تأخير التقابض في صرف العملات", icon: "💱", sameGenre: false, correctInitial: "haram", difficulty: 2, defaultImmediacy: "not-required", defaultEquality: "not-required", correctImmediacy: "required", correctEquality: "not-required", successMsg: "ممتاز ! تأخير استلام اليورو <strong>ربا النساء</strong>. صرف العملات يجب أن يكون يداً بيد في مجلس العقد.", hintMsg: "صرف العملات... هل يجوز تأخير التسليم؟" },
        { id: 4, proposition: "يشتري شخص أساور ذهب اليوم ويدفع ثمنها على دفعات شهرية.", title: "شراء أساور ذهب بالتقسيط", icon: "💍", sameGenre: false, correctInitial: "haram", difficulty: 2, defaultImmediacy: "not-required", defaultEquality: "not-required", correctImmediacy: "required", correctEquality: "not-required", successMsg: "دقيق ! شراء الذهب بالتقسيط فيه <strong>ربا النساء</strong>. تبادل الذهب بالنقود يجب أن يكون يداً بيد في مجلس العقد.", hintMsg: "الذهب مقابل النقود... تأخير الدفع يخل بشرط التقابض الفوري" },
        { id: 5, proposition: "يسلم تاجر 100 كغ من القمح الممتاز ويأخذ 140 كغ من القمح العادي عند الحصاد القادم.", title: "مبادلة قمح بقمح مع زيادة وتأخير", icon: "🌾", sameGenre: true, correctInitial: "haram", difficulty: 3, defaultImmediacy: "not-required", defaultEquality: "not-required", correctImmediacy: "required", correctEquality: "required", successMsg: "صحيح ! القمح بالقمح <strong>نفس الجنس</strong>. التفاضل محرم (<strong>ربا الفضل</strong>) مع ضرورة التقابض الفوري.", hintMsg: "القمح بالقمح... زيادة في الكمية مع تأخير" },
        { id: 6, proposition: "يتفق فلاحان على مبادلة 200 كغ من الشعير بـ 200 كغ من الشعير من محصول آخر بعد شهر.", title: "تأجيل تسليم الشعير في مبادلة الشعير", icon: "🌿", sameGenre: true, correctInitial: "haram", difficulty: 2, defaultImmediacy: "not-required", defaultEquality: "required", correctImmediacy: "required", correctEquality: "required", successMsg: "أحسنت ! الشعير بالشعير <strong>نفس الجنس</strong>. التساوي موجود لكن <strong>تأخير القبض</strong> = <strong>ربا النساء</strong>.", hintMsg: "الكميات متساوية... لكن ماذا عن توقيت التسليم؟" },
        { id: 7, proposition: "يسلم شخص 10 كغ من التفاح العادي ويأخذ 8 كغ من التفاح الممتاز.", title: "مبادلة تفاح بتفاح أفضل مع نقصان", icon: "🍎", sameGenre: true, correctInitial: "halal", difficulty: 1, defaultImmediacy: "not-required", defaultEquality: "not-required", correctImmediacy: "not-required", correctEquality: "not-required", successMsg: "صحيح ! التفاح ليس من الأصناف الربوية. يجوز التفاضل في المقدار مع اختلاف الجودة.", hintMsg: "" },
        { id: 8, proposition: "يقرض شخص صديقه 1000 دينار على أن يردها بعد سنة دون أي زيادة.", title: "قرض حسن", icon: "🤝", sameGenre: false, correctInitial: "halal", difficulty: 1, defaultImmediacy: "not-required", defaultEquality: "not-required", correctImmediacy: "not-required", correctEquality: "not-required", successMsg: "صحيح ! هذا <strong>قرض حسن</strong> جائز شرعاً. إقراض المال دون زيادة من أفضل الأعمال وأجرها عظيم.", hintMsg: "" },
        { id: 9, proposition: "صرف شخص ورقة نقدية من فئة 10 دنانير مقابل قطعتين من فئة 5 دنانير، فقبض 5 دنانير فورًا وأُجّل قبض الـ5 دنانير الأخرى إلى وقت لاحق.", title: "مبادلة عملات ورقية مع تأخير جزئي", icon: "💵", sameGenre: true, correctInitial: "haram", difficulty: 3, defaultImmediacy: "required", defaultEquality: "required", correctImmediacy: "required", correctEquality: "required", successMsg: "ممتاز ! العملات الورقية <strong>نفس الجنس</strong>. عدم التقابض الكامل في مجلس العقد = <strong>ربا النساء</strong>.", hintMsg: "العملات الورقية... التساوي موجود لكن هل القبض كامل؟" },
        { id: 10, proposition: "قيام شركة صرافة بحجز سعر صرف الدولار باليورو اليوم مع تأجيل تنفيذ عملية التبادل إلى موعد لاحق.", title: "صرف الدولار باليورو مع تأخير التسليم", icon: "🏦", sameGenre: false, correctInitial: "haram", difficulty: 2, defaultImmediacy: "not-required", defaultEquality: "not-required", correctImmediacy: "required", correctEquality: "not-required", successMsg: "أحسنت ! تأخير تسليم العملات في الصرف <strong>ربا النساء</strong>. يجب أن يتم التقابض فوراً في مجلس العقد.", hintMsg: "صرف العملات... حجز السعر مع تأخير التنفيذ" }
    ];

    const quizQuestionsBankUnit1 = [
        { question: 'ما هو أول بنك إسلامي متكامل؟', options: ['بيت التمويل الكويتي', 'بنك دبي الإسلامي', 'بنك فيصل الإسلامي', 'البنك الإسلامي للتنمية'], correct: 1, feedback: 'بنك دبي الإسلامي تأسس عام 1975 ويُعتبر أول بنك إسلامي متكامل في العالم.' },
        { question: 'أي الدول تعتمد النظام المصرفي الإسلامي الكامل؟', options: ['السعودية', 'ماليزيا', 'السودان', 'الإمارات'], correct: 2, feedback: 'السودان وإيران هما أبرز الدول التي تعتمد النظام المصرفي الإسلامي الكامل.' },
        { question: 'ما المصدر الأساسي لتحريم ربا النسيئة؟', options: ['السنة', 'القرآن الكريم', 'الإجماع', 'المعايير الدولية'], correct: 1, feedback: 'تحريم ربا النسيئة ثابت بالقرآن الكريم.' },
        { question: 'من تصدر المعايير المحاسبية والشرعية؟', options: ['صندوق النقد', 'منظمة التجارة', 'أيوفي (AAOIFI)', 'البنك الدولي'], correct: 2, feedback: 'AAOIFI تصدر المعايير المحاسبية والشرعية للصناعة المالية الإسلامية.' },
        { question: 'ما الفارق الجوهري في الرقابة؟', options: ['لا فرق', 'رقابة شرعية ومالية معاً', 'التقليدي أكثر رقابة', 'لا رقابة في الإسلامي'], correct: 1, feedback: 'التمويل الإسلامي يتميز بوجود هيئة رقابة شرعية مستقلة إلى جانب الرقابة المالية.' },
        { question: 'ما هو عقد المرابحة؟', options: ['بيع بالأجل', 'بيع برأس المال وربح معلوم', 'قرض بفائدة', 'شراكة في الربح'], correct: 1, feedback: 'المرابحة هي بيع برأس المال وربح معلوم متفق عليه بين الطرفين.' },
        { question: 'ما هي صيغة المضاربة؟', options: ['قرض حسن', 'شركة برأس مال من طرف وعمل من آخر', 'بيع بالتقسيط', 'تأجير'], correct: 1, feedback: 'المضاربة هي شركة برأس مال من طرف وعمل من الطرف الآخر.' },
        { question: 'ما هو دور هيئة الرقابة الشرعية؟', options: ['التدقيق المالي فقط', 'التأكد من توافق المعاملات مع الشريعة', 'إدارة البنك', 'تسويق المنتجات'], correct: 1, feedback: 'هيئة الرقابة الشرعية تتأكد من توافق جميع معاملات البنك مع أحكام الشريعة الإسلامية.' },
        { question: 'متى تأسس بيت التمويل الكويتي؟', options: ['1975', '1977', '1980', '1985'], correct: 1, feedback: 'تأسس بيت التمويل الكويتي عام 1977 كأحد أقدم البنوك الإسلامية.' },
        { question: 'ما هو عقد الإجارة؟', options: ['بيع', 'تأجير', 'قرض', 'شراكة'], correct: 1, feedback: 'عقد الإجارة هو عقد تأجير منفعة معلومة لقاء أجر معلوم.' }
    ];

    const quizQuestionsBankUnit2 = [
        { question: 'ما تعريف الربا لغة؟', options: ['النقصان', 'الزيادة', 'التساوي', 'التبادل'], correct: 1, feedback: 'الربا في اللغة هو الزيادة، مأخوذ من ربا الشيء إذا زاد.' },
        { question: 'كم عدد أقسام الربا الرئيسية؟', options: ['1', '2', '3', '4'], correct: 1, feedback: 'للربا قسمان رئيسيان: ربا النسيئة وربا الفضل.' },
        { question: 'ما هو ربا النسيئة؟', options: ['الزيادة في نفس الجنس', 'الزيادة المشروطة مقابل الأجل', 'بيع الذهب بالذهب', 'تأخير التسليم فقط'], correct: 1, feedback: 'ربا النسيئة هو الزيادة المشروطة في مقابل الأجل، وهو محرم بالقرآن الكريم.' },
        { question: 'أي المعاملات ربا فضل؟', options: ['قرض بفائدة', 'مبادلة قمح جيد بـ120 كغ عادي', 'تأخير الدين مع زيادة', 'شراء بالتقسيط'], correct: 1, feedback: 'مبادلة القمح بالقمح مع تفاضل في المقدار تعتبر ربا فضل.' },
        { question: 'ما المصدر الأساسي لتحريم ربا النسيئة؟', options: ['السنة', 'القرآن الكريم', 'الإجماع', 'القياس'], correct: 1, feedback: 'تحريم ربا النسيئة ثابت بالقرآن الكريم في آيات متعددة.' },
        { question: 'ما الأصناف الربوية في الحديث؟', options: ['الذهب والفضة فقط', 'الذهب والفضة والبر والشعير والتمر والملح', 'كل الطعام', 'العملات فقط'], correct: 1, feedback: 'الأصناف الربوية هي: الذهب والفضة والبر والشعير والتمر والملح.' },
        { question: 'ما علة ربا الفضل في الذهب والفضة؟', options: ['الوزن', 'الثمنية', 'اللون', 'الندرة'], correct: 1, feedback: 'العلة في الذهب والفضة هي الثمنية عند جمهور الفقهاء.' },
        { question: 'شرط مبادلة نفس الجنس؟', options: ['التساوي فقط', 'الفورية فقط', 'التساوي والفورية', 'لا شروط'], correct: 2, feedback: 'يشترط التساوي في المقدار والتقابض الفوري في مجلس العقد.' },
        { question: 'حكم مبادلة الذهب بالذهب مع زيادة؟', options: ['جائزة', 'مكروهة', 'محرمة (ربا فضل)', 'جائزة إذا يسيرة'], correct: 2, feedback: 'مبادلة الذهب بالذهب مع الزيادة محرمة، وهي من ربا الفضل.' },
        { question: 'حكم صرف العملات مع تأخير التقابض؟', options: ['جائز', 'مكروه', 'محرم (ربا النساء)', 'جائز إذا يسير'], correct: 2, feedback: 'صرف العملات مع تأخير التقابض محرم، وهو من ربا النسيئة.' },
        { question: 'ما حكم بيع الذهب بالفضة مع تأخير القبض؟', options: ['جائز', 'محرم', 'مكروه', 'جائز بشروط'], correct: 1, feedback: 'بيع الذهب بالفضة مع تأخير القبض محرم لأنه من ربا النسيئة.' },
        { question: 'ما هي علة الربا في البر والشعير والتمر والملح؟', options: ['الوزن', 'الطعم والادخار', 'اللون', 'الندرة'], correct: 1, feedback: 'العلة هي الطعم والادخار (القوتية) عند جمهور الفقهاء.' },
        { question: 'حكم بيع التمر بالتمر مع التفاضل؟', options: ['جائز', 'محرم', 'مكروه', 'جائز للحاجة'], correct: 1, feedback: 'بيع التمر بالتمر مع التفاضل محرم لأنه من ربا الفضل.' },
        { question: 'ما هو ربا النساء؟', options: ['زيادة مقابل الأجل', 'تأخير القبض في الأصناف الربوية', 'زيادة في المقدار', 'قرض بفائدة'], correct: 1, feedback: 'ربا النساء هو تأخير القبض في الأصناف الربوية.' },
        { question: 'حكم بيع صاع تمر بصاعين مع التقابض الفوري؟', options: ['جائز', 'محرم', 'مكروه', 'جائز للحاجة'], correct: 1, feedback: 'محرم لأنه ربا فضل، فلا بد من التساوي مع التقابض.' },
        { question: 'ما حكم القرض الذي يشترط فيه زيادة؟', options: ['جائز', 'محرم', 'مكروه', 'جائز إذا يسيرة'], correct: 1, feedback: 'كل قرض جر نفعاً مشروطاً فهو ربا محرم.' },
        { question: 'ما حكم مبادلة الذهب المستعمل بذهب جديد مع دفع الفارق؟', options: ['جائز', 'محرم', 'مكروه', 'جائز للحاجة'], correct: 1, feedback: 'محرم لأنه ربا فضل، يجب التساوي في المقدار مع التقابض.' },
        { question: 'ما حكم بيع العملات الرقمية مع تأخير التسليم؟', options: ['جائز', 'محرم', 'مكروه', 'جائز بشروط'], correct: 1, feedback: 'محرم لأنه من ربا النسيئة إذا كان التأخير في قبض البدلين.' },
        { question: 'ما شرط جواز صرف العملات؟', options: ['التقابض الفوري', 'التساوي', 'التأجيل', 'لا شروط'], correct: 0, feedback: 'يشترط التقابض الفوري (يداً بيد) في مجلس العقد لصحة صرف العملات.' },
        { question: 'ما حكم بيع الذهب بالتقسيط؟', options: ['جائز', 'محرم', 'مكروه', 'جائز للحاجة'], correct: 1, feedback: 'محرم لأنه من ربا النسيئة، يجب التقابض الفوري عند تبادل الذهب بالنقود.' }
    ];

    const quizQuestionsBankGharar = [
        { question: 'ما هو تعريف الغرر في اللغة؟', options: ['الزيادة', 'الخطر والخداع والمخاطرة', 'التأخير', 'النقصان'], correct: 1, feedback: 'الغرر في اللغة هو الخطر والخداع والمخاطرة.' },
        { question: 'ما هو حكم الغرر الكثير؟', options: ['جائز', 'مكروه', 'محرم', 'مباح'], correct: 2, feedback: 'الغرر الكثير محرم شرعاً لأنه يؤدي إلى النزاع وأكل المال بالباطل.' },
        { question: 'أي المعاملات من الغرر المحرم؟', options: ['بيع الثمار بعد بدو صلاحها', 'بيع السمك في الماء قبل صيده', 'بيع الدار مع جهالة أساساتها', 'استئجار الدار شهراً'], correct: 1, feedback: 'بيع السمك في الماء قبل صيده غرر محرم لعدم القدرة على التسليم.' },
        { question: 'ما الدليل من السنة على تحريم الغرر؟', options: ['حديث "الذهب بالذهب"', 'حديث النهي عن بيع الغرر', 'حديث "إنما الأعمال بالنيات"', 'حديث "البيعان بالخيار"'], correct: 1, feedback: 'ورد النهي عن بيع الغرر في صحيح مسلم.' },
        { question: 'أي التطبيقات من الغرر المحرم؟', options: ['عقد السلم', 'التأمين التكافلي', 'التأمين التجاري التقليدي', 'المرابحة'], correct: 2, feedback: 'التأمين التجاري التقليدي يحتوي على غرر كثير محرم.' },
        { question: 'ما حكم بيع ما ليس عندك؟', options: ['جائز', 'محرم', 'مكروه', 'جائز بشروط'], correct: 1, feedback: 'بيع ما ليس عندك محرم لأنه من الغرر لعدم القدرة على التسليم.' },
        { question: 'ما هو الغرر اليسير؟', options: ['جهالة كثيرة', 'جهالة قليلة لا تؤثر على العقد', 'خطر كبير', 'خداع'], correct: 1, feedback: 'الغرر اليسير هو الجهالة القليلة التي لا تؤثر على صحة العقد.' },
        { question: 'حكم بيع الجنين في بطن أمه؟', options: ['جائز', 'محرم', 'مكروه', 'جائز بشروط'], correct: 1, feedback: 'بيع الجنين في بطن أمه محرم لأنه غرر كبير لعدم معرفة صفاته.' },
        { question: 'ما حكم بيع اللبن في الضرع؟', options: ['جائز', 'محرم', 'مكروه', 'جائز للحاجة'], correct: 1, feedback: 'بيع اللبن في الضرع محرم لأنه غرر لعدم معرفة مقداره وصفاته.' },
        { question: 'ما حكم بيع الثمار قبل بدو صلاحها؟', options: ['جائز', 'محرم', 'مكروه', 'جائز بشروط'], correct: 1, feedback: 'بيع الثمار قبل بدو صلاحها منهي عنه لاحتمال تلفها.' },
        { question: 'ما هو عقد السلم؟', options: ['بيع غرر', 'بيع مؤجل الثمن', 'بيع مؤجل المثمن معجل الثمن', 'قرض'], correct: 2, feedback: 'عقد السلم هو بيع مؤجل المثمن معجل الثمن، وهو جائز استثناءً من الغرر.' },
        { question: 'ما حكم بيع السيف المسلول؟', options: ['جائز', 'محرم', 'مكروه', 'جائز للحاجة'], correct: 1, feedback: 'بيع السيف المسلول من الغرر لعدم معرفة جودته الحقيقية.' },
        { question: 'ما الفرق بين الغرر والجهالة؟', options: ['لا فرق', 'الغرر أعم من الجهالة', 'الجهالة أعم من الغرر', 'مترادفان'], correct: 1, feedback: 'الغرر أعم من الجهالة، فالغرر يشمل الخطر والخداع والجهالة.' },
        { question: 'ما حكم بيع العبد الآبق (الهارب)؟', options: ['جائز', 'محرم', 'مكروه', 'جائز للحاجة'], correct: 1, feedback: 'بيع العبد الآبق محرم لأنه غرر لعدم القدرة على التسليم.' },
        { question: 'ما حكم بيع الطير في الهواء؟', options: ['جائز', 'محرم', 'مكروه', 'جائز للحاجة'], correct: 1, feedback: 'بيع الطير في الهواء محرم لأنه غرر لعدم القدرة على التسليم.' },
        { question: 'ما حكم بيع السمك في الماء الكثير؟', options: ['جائز', 'محرم', 'مكروه', 'جائز للحاجة'], correct: 1, feedback: 'بيع السمك في الماء الكثير محرم لأنه غرر لعدم القدرة على التسليم.' },
        { question: 'ما حكم بيع الحصاة (إلقاء حصاة لتحديد المبيع)؟', options: ['جائز', 'محرم', 'مكروه', 'جائز للحاجة'], correct: 1, feedback: 'بيع الحصاة محرم لأنه من بيوع الجاهلية التي فيها غرر كبير.' },
        { question: 'ما حكم بيع الملامسة (أي ثوب تلمسه فهو لك)؟', options: ['جائز', 'محرم', 'مكروه', 'جائز للحاجة'], correct: 1, feedback: 'بيع الملامسة محرم لأنه من بيوع الجاهلية التي فيها غرر وجهالة.' },
        { question: 'ما حكم التأمين التجاري التقليدي؟', options: ['جائز', 'محرم', 'مكروه', 'جائز للحاجة'], correct: 1, feedback: 'التأمين التجاري التقليدي محرم لاشتماله على الغرر والقمار.' },
        { question: 'ما هو بديل التأمين التجاري في الإسلام؟', options: ['لا بديل', 'التأمين التكافلي', 'القرض', 'الادخار فقط'], correct: 1, feedback: 'التأمين التكافلي هو البديل الشرعي القائم على التعاون والتبرع.' }
    ];

    let quizQuestionsUnit1 = [], quizQuestionsUnit2 = [], quizQuestionsGharar = [];
    let currentQuizUnit1 = 0, userAnswersUnit1 = [], quizSubmittedUnit1 = false;
    let currentQuizUnit2 = 0, userAnswersUnit2 = [], quizSubmittedUnit2 = false;
    let currentQuizGharar = 0, userAnswersGharar = [], quizSubmittedGharar = false;

    // ✅ Variables pour le suivi des tentatives
    let quizAttemptUnit1 = 0;
    let quizAttemptUnit2 = 0;
    let quizAttemptGharar = 0;
    let quizPassedUnit1 = false;
    let quizPassedUnit2 = false;
    let quizPassedGharar = false;

    // ==========================================
    // RÉFÉRENCES DOM
    // ==========================================
    let homePageScreen, portal, moduleEntranceScreen, moduleRibaTrainingScreen, transitionMoneyExchangeScreen;
    let dashboardScreen1, dashboardScreen2, moduleGhararTrainingScreen;
    let topicDifferenceScreen, topicShariaScreen, topicFaqScreen, topicRibaBeyouScreen, topicBayAlInahScreen;
    let quizModalUnit1, quizModalUnit2, quizModalGharar;
    let ribaDefModal, ribaTypesModal, ribaNaseeahModal;
    let ghararDefModal, ghararTypesModal, ghararMeaningModal, insuranceWarningModal, faqModal;
    let lightboxOverlay, illaExplanationModal, loanModal, exchangeModal;
    let scenariosModule;

    function cacheDomReferences() {
        homePageScreen = document.getElementById('homePageScreen');
        portal = document.getElementById('portalScreen');
        moduleEntranceScreen = document.getElementById('moduleEntranceScreen');
        moduleRibaTrainingScreen = document.getElementById('moduleRibaTrainingScreen');
        transitionMoneyExchangeScreen = document.getElementById('transitionMoneyExchangeScreen');
        dashboardScreen1 = document.getElementById('dashboardScreen1');
        dashboardScreen2 = document.getElementById('dashboardScreen2');
        moduleGhararTrainingScreen = document.getElementById('moduleGhararTrainingScreen');
        topicDifferenceScreen = document.getElementById('topicDifferenceScreen');
        topicShariaScreen = document.getElementById('topicShariaScreen');
        topicFaqScreen = document.getElementById('topicFaqScreen');
        topicRibaBeyouScreen = document.getElementById('topicRibaBeyouScreen');
        topicBayAlInahScreen = document.getElementById('topicBayAlInahScreen');
        quizModalUnit1 = document.getElementById('quizModalUnit1');
        quizModalUnit2 = document.getElementById('quizModalUnit2');
        quizModalGharar = document.getElementById('quizModalGharar');
        ribaDefModal = document.getElementById('ribaDefModal');
        ribaTypesModal = document.getElementById('ribaTypesModal');
        ribaNaseeahModal = document.getElementById('ribaNaseeahModal');
        ghararDefModal = document.getElementById('ghararDefModal');
        ghararTypesModal = document.getElementById('ghararTypesModal');
        ghararMeaningModal = document.getElementById('ghararMeaningModal');
        insuranceWarningModal = document.getElementById('insuranceWarningModal');
        faqModal = document.getElementById('faqModal');
        lightboxOverlay = document.getElementById('lightboxOverlay');
        illaExplanationModal = document.getElementById('illaExplanationModal');
        loanModal = document.getElementById('loanModal');
        exchangeModal = document.getElementById('exchangeModal');
        scenariosModule = document.getElementById('scenariosModule');
    }

    function hideAllScreens() {
        const screens = ['homePageScreen', 'portalScreen', 'moduleEntranceScreen', 'moduleRibaTrainingScreen', 'transitionMoneyExchangeScreen', 'dashboardScreen1', 'dashboardScreen2', 'moduleGhararTrainingScreen', 'topicDifferenceScreen', 'topicShariaScreen', 'topicFaqScreen', 'topicRibaBeyouScreen', 'topicBayAlInahScreen', 'quizModalUnit1', 'quizModalUnit2', 'quizModalGharar', 'ribaDefModal', 'ribaTypesModal', 'ribaNaseeahModal', 'ghararDefModal', 'ghararTypesModal', 'ghararMeaningModal', 'insuranceWarningModal', 'faqModal', 'lightboxOverlay', 'illaExplanationModal', 'loanModal', 'exchangeModal', 'scenariosModule'];
        screens.forEach(id => { const el = document.getElementById(id); if(el) el.classList.add('hidden'); });
        document.body.style.overflow = '';
    }

    function scrollToTop() { window.scrollTo({ top: 0, behavior: 'smooth' }); }

    // ==========================================
    // NAVIGATION PRINCIPALE
    // ==========================================
    function showHomePage() { hideAllScreens(); if(homePageScreen) { homePageScreen.classList.remove('hidden'); homePageScreen.scrollTop = 0; } scrollToTop(); }
    function showPortal() { hideAllScreens(); if(portal) portal.classList.remove('hidden'); currentCarouselIndex = 0; updateCarousel(); scrollToTop(); }
    function showDashboard1() { hideAllScreens(); if(dashboardScreen1) dashboardScreen1.classList.remove('hidden'); scrollToTop(); }
    function showDashboard2() { hideAllScreens(); if(dashboardScreen2) dashboardScreen2.classList.remove('hidden'); scrollToTop(); }
    function showModuleEntrance() { hideAllScreens(); if(moduleEntranceScreen) moduleEntranceScreen.classList.remove('hidden'); currentStep = 1; cashCardState = 0; ribaCardState = 0; resetAllCards(); updateStepDisplay(); scrollToTop(); }
    function showModuleEntranceAtStep(step) { hideAllScreens(); if(moduleEntranceScreen) moduleEntranceScreen.classList.remove('hidden'); currentStep = step; updateStepDisplay(); scrollToTop(); }
    function showModuleRibaTraining() { hideAllScreens(); if(moduleRibaTrainingScreen) moduleRibaTrainingScreen.classList.remove('hidden'); ribaCurrentStep = 1; ribaDefCardState = 0; ribaTypesCardState = 0; ribaNaseeahLampVisited = false; resetRibaCards(); resetRibaLampState(); resetExploration(); updateRibaStepDisplay(); isInRibaDashboard = false; updateRibaBackButton(); resetSimulation(); choiceMade = false; scrollToTop(); }
    function showModuleGhararTraining() { hideAllScreens(); if(moduleGhararTrainingScreen) moduleGhararTrainingScreen.classList.remove('hidden'); ghararCurrentStep = 1; ghararDefCardState = 0; ghararTypesCardState = 0; resetGhararCards(); updateGhararStepDisplay(); scrollToTop(); }
    function showScenariosModule() { hideAllScreens(); if(scenariosModule) { scenariosModule.classList.remove('hidden'); loadCase(0); } scrollToTop(); }
    function showTransitionMoneyExchange() { hideAllScreens(); if(transitionMoneyExchangeScreen) transitionMoneyExchangeScreen.classList.remove('hidden'); currentTransStep = 1; updateTransStepDisplay(); scrollToTop(); }
    function showTopicDifference(context) { returnContext = context || 'module'; hideAllScreens(); if(topicDifferenceScreen) topicDifferenceScreen.classList.remove('hidden'); currentDiffStep = 1; updateDiffStepDisplay(); scrollToTop(); }
    function showTopicSharia(context) { returnContext = context || 'module'; hideAllScreens(); if(topicShariaScreen) topicShariaScreen.classList.remove('hidden'); currentShariaStep = 1; updateShariaStepDisplay(); scrollToTop(); }
    function showTopicFaq() { hideAllScreens(); if(topicFaqScreen) topicFaqScreen.classList.remove('hidden'); reattachFaqEvents(); scrollToTop(); }
    function showTopicRibaBeyou() { hideAllScreens(); if(topicRibaBeyouScreen) topicRibaBeyouScreen.classList.remove('hidden'); currentRibaBeyouStep = 1; updateRibaBeyouStepDisplay(); scrollToTop(); }
    function showTopicBayAlInah() { hideAllScreens(); if(topicBayAlInahScreen) topicBayAlInahScreen.classList.remove('hidden'); currentInahStep = 1; updateInahStepDisplay(); resetSimulation(); scrollToTop(); }
    function goBackToRibaStep6() { hideAllScreens(); if(moduleRibaTrainingScreen) moduleRibaTrainingScreen.classList.remove('hidden'); ribaCurrentStep = 6; isInRibaDashboard = false; updateRibaStepDisplay(); updateRibaBackButton(); scrollToTop(); }
    function goBackToRibaDashboard() { isInRibaDashboard = true; hideAllScreens(); if(moduleRibaTrainingScreen) moduleRibaTrainingScreen.classList.remove('hidden'); if(transitionMoneyExchangeScreen) transitionMoneyExchangeScreen.classList.add('hidden'); ribaCurrentStep = 4; choiceMade = false; updateRibaStepDisplay(); updateRibaBackButton(); setTimeout(() => { reattachTransitionChoice(); }, 50); scrollToTop(); }
    function goBackToRibaStep4() { hideAllScreens(); if(moduleRibaTrainingScreen) moduleRibaTrainingScreen.classList.remove('hidden'); ribaCurrentStep = 4; choiceMade = false; updateRibaStepDisplay(); updateRibaBackButton(); setTimeout(() => { reattachTransitionChoice(); }, 50); scrollToTop(); }

    // ==========================================
    // CAROUSEL
    // ==========================================
    function updateCarousel() {
        const track = document.getElementById('carouselTrack');
        if(track) track.style.transform = 'translateX(' + (currentCarouselIndex * (window.innerWidth >= 768 ? 50 : 100)) + '%)';
        document.querySelectorAll('.carousel-dot').forEach((d, i) => d.classList.toggle('active', i === currentCarouselIndex));
        const prevBtn = document.getElementById('carouselPrevBtn'), nextBtn = document.getElementById('carouselNextBtn');
        if(prevBtn) prevBtn.disabled = currentCarouselIndex === 0;
        if(nextBtn) nextBtn.disabled = currentCarouselIndex === totalCarouselSlides - 1;
    }

    // ==========================================
    // MODULE 1 - ENTRANCE
    // ==========================================
    function updateStepDisplay() {
        for (let i = 1; i <= totalSteps; i++) { const step = document.getElementById('step' + i); if (step) { if (i === currentStep) step.classList.remove('step-hidden'); else step.classList.add('step-hidden'); } }
        ['stepDot1','stepDot2','stepDot3','stepDot4','stepDot5'].forEach((id, index) => { const dot = document.getElementById(id); if (dot) { dot.classList.remove('active', 'completed'); if (index + 1 === currentStep) dot.classList.add('active'); else if (index + 1 < currentStep) dot.classList.add('completed'); } });
        const stepCounter = document.getElementById('stepCounter'); if(stepCounter) stepCounter.textContent = currentStep + ' / ' + totalSteps;
        const stepLabel = document.getElementById('stepLabel'); if(stepLabel) stepLabel.textContent = 'الخطوة ' + currentStep + ' من ' + totalSteps;
        const prevBtn = document.getElementById('prevStepBtn'); if(prevBtn) prevBtn.disabled = (currentStep === 1);
        updateNextStepButtonState();
        const nextBtn = document.getElementById('nextStepBtn');
        if(nextBtn) { nextBtn.style.display = currentStep === totalSteps ? 'none' : 'flex'; }
    }
    function canProceedToNextStep() { if (currentStep === 1) return cashCardState >= 3 && ribaCardState >= 3; return true; }
    function updateNextStepButtonState() { const nextBtn = document.getElementById('nextStepBtn'); if (nextBtn) nextBtn.disabled = !canProceedToNextStep(); }
    
    function resetAllCards() {
        const cashTitle = document.getElementById('cashTitle'), cashSubtitle = document.getElementById('cashSubtitle'), cashCard = document.getElementById('proNoCashCard'), cashFooterText = document.getElementById('cashFooterText');
        const ribaTitle = document.getElementById('ribaTitle'), ribaSubtitle = document.getElementById('ribaSubtitle'), ribaCard = document.getElementById('proNoRibaCard'), ribaFooterText = document.getElementById('ribaFooterText');
        const msgDiv = document.getElementById('proMessageArea1');
        if(cashTitle) { cashTitle.classList.add('card-title-hidden'); cashTitle.classList.remove('card-title-visible'); }
        if(cashSubtitle) { cashSubtitle.classList.add('card-subtitle-hidden'); cashSubtitle.classList.remove('card-subtitle-visible'); }
        if(cashCard) cashCard.classList.remove('card-revealed', 'card-discovery-complete');
        if(cashFooterText) cashFooterText.textContent = 'انقر لاكتشاف المفهوم'; cashCardState = 0;
        if(ribaTitle) { ribaTitle.classList.add('card-title-hidden'); ribaTitle.classList.remove('card-title-visible'); }
        if(ribaSubtitle) { ribaSubtitle.classList.add('card-subtitle-hidden'); ribaSubtitle.classList.remove('card-subtitle-visible'); }
        if(ribaCard) ribaCard.classList.remove('card-revealed', 'card-discovery-complete');
        if(ribaFooterText) ribaFooterText.textContent = 'انقر لاكتشاف المفهوم'; ribaCardState = 0;
        if(msgDiv) msgDiv.innerHTML = '<div class="flex items-center gap-3 mb-2"><i class="fas fa-scroll text-2xl text-[#B8860B]"></i><h3 class="text-xl font-bold text-[#8B6914]">مركز التحليل الشرعي</h3></div><p class="text-[#4A3E28] leading-relaxed">انقر على إحدى البطاقتين أعلاه لاكتشاف المفهوم.</p>';
        updateNextStepButtonState();
    }

    function handleCashCardClick() {
        const cashTitle = document.getElementById('cashTitle'), cashSubtitle = document.getElementById('cashSubtitle'), cashCard = document.getElementById('proNoCashCard'), cashFooterText = document.getElementById('cashFooterText'), msgDiv = document.getElementById('proMessageArea1');
        if (cashCardState === 0) { if(cashTitle) { cashTitle.classList.remove('card-title-hidden'); cashTitle.classList.add('card-title-visible'); } setTimeout(() => { if(cashSubtitle) { cashSubtitle.classList.remove('card-subtitle-hidden'); cashSubtitle.classList.add('card-subtitle-visible'); } }, 200); if(cashCard) cashCard.classList.add('card-revealed'); if(cashFooterText) cashFooterText.textContent = 'انقر مجدّدا للتحليل الشرعي'; cashCardState = 1; }
        else if (cashCardState === 1 || cashCardState === 3) { if(msgDiv) msgDiv.innerHTML = '<div class="flex items-center gap-3 mb-2"><i class="fas fa-scroll text-2xl text-[#B8860B]"></i><h3 class="text-xl font-bold text-[#8B6914]">ليس صحيحًا أن التمويل الإسلامي «لا يتعامل بالنقد»</h3></div><p class="text-[#3A3222] leading-relaxed"><span class="text-[#B8860B] font-bold">✅ سبب الانتشار:</span> غلبة عقد المرابحة...</p>'; if(cashCardState === 1) { if(cashCard) cashCard.classList.add('card-discovery-complete'); if(cashFooterText) cashFooterText.textContent = 'لقد تم الاكتشاف ✓'; cashCardState = 3; updateNextStepButtonState(); } }
    }

    function handleRibaCardClick() {
        const ribaTitle = document.getElementById('ribaTitle'), ribaSubtitle = document.getElementById('ribaSubtitle'), ribaCard = document.getElementById('proNoRibaCard'), ribaFooterText = document.getElementById('ribaFooterText'), msgDiv = document.getElementById('proMessageArea1');
        if (ribaCardState === 0) { if(ribaTitle) { ribaTitle.classList.remove('card-title-hidden'); ribaTitle.classList.add('card-title-visible'); } setTimeout(() => { if(ribaSubtitle) { ribaSubtitle.classList.remove('card-subtitle-hidden'); ribaSubtitle.classList.add('card-subtitle-visible'); } }, 200); if(ribaCard) ribaCard.classList.add('card-revealed'); if(ribaFooterText) ribaFooterText.textContent = 'انقر مجدّدا للتحليل الشرعي'; ribaCardState = 1; }
        else if (ribaCardState === 1 || ribaCardState === 3) { if(msgDiv) msgDiv.innerHTML = '<div class="flex items-center gap-3 mb-2"><i class="fas fa-scroll text-2xl text-[#B8860B]"></i><h3 class="text-xl font-bold text-[#8B6914]">صحيح لكن "لا تتعامل بالربا" جزء من الصورة</h3></div><p class="text-[#3A3222] leading-relaxed">...</p>'; if(ribaCardState === 1) { if(ribaCard) ribaCard.classList.add('card-discovery-complete'); if(ribaFooterText) ribaFooterText.textContent = 'لقد تم الاكتشاف ✓'; ribaCardState = 3; updateNextStepButtonState(); } }
    }

    // ==========================================
    // MODULE RIBA TRAINING (ENRICHI)
    // ==========================================
    function updateRibaStepDisplay() {
        for (let i = 1; i <= ribaTotalSteps; i++) { const dot = document.getElementById('ribaStepDot' + i); if (dot) { dot.classList.remove('active', 'completed'); if (i === ribaCurrentStep) dot.classList.add('active'); else if (i < ribaCurrentStep) dot.classList.add('completed'); } }
        const stepCounter = document.getElementById('ribaStepCounter'); if(stepCounter) stepCounter.textContent = ribaCurrentStep + ' / ' + ribaTotalSteps;
        const stepLabel = document.getElementById('ribaStepLabel'); if(stepLabel) stepLabel.textContent = 'الخطوة ' + ribaCurrentStep + ' من ' + ribaTotalSteps;
        for (let i = 1; i <= 6; i++) { const stepEl = document.getElementById('ribaStep' + i); if(stepEl) stepEl.classList.add('step-hidden'); }
        const currentStepEl = document.getElementById('ribaStep' + ribaCurrentStep); if(currentStepEl) currentStepEl.classList.remove('step-hidden');
        if (ribaCurrentStep === 1) reattachEvidenceTabs();
        if (ribaCurrentStep === 4) { setTimeout(() => { reattachTransitionChoice(); }, 50); }
        if (ribaCurrentStep === 5) { choiceMade = false; setTimeout(() => { reattachTransitionChoice(); }, 50); }
        const prevBtn = document.getElementById('ribaPrevStepBtn'), nextBtn = document.getElementById('ribaNextStepBtn');
        if(prevBtn) prevBtn.disabled = (ribaCurrentStep === 1);
        if(nextBtn) { let disableNext = false; if (ribaCurrentStep === 2 && !(ribaDefCardState >= 3 && ribaTypesCardState >= 3)) disableNext = true; else if (ribaCurrentStep === 5 || ribaCurrentStep === ribaTotalSteps) { nextBtn.style.display = 'none'; return; } else nextBtn.style.display = 'flex'; nextBtn.disabled = disableNext; }
    }

    function resetRibaCards() { document.querySelectorAll('#moduleRibaTrainingScreen .card-title-visible').forEach(el => { el.classList.remove('card-title-visible'); el.classList.add('card-title-hidden'); }); document.querySelectorAll('#moduleRibaTrainingScreen .brainstorm-card').forEach(el => el.classList.remove('card-revealed', 'revealed')); document.querySelectorAll('#moduleRibaTrainingScreen .card-subtitle-visible').forEach(el => { el.classList.remove('card-subtitle-visible'); el.classList.add('card-subtitle-hidden'); }); const defTitle = document.getElementById('ribaDefTitle'); if(defTitle) defTitle.textContent = '"الفائدة على القرض منذ بداية العقد"'; const typesTitle = document.getElementById('ribaTypesTitle'); if(typesTitle) typesTitle.textContent = '"الزيادة على الدين الذي حل اجله مقابل التاجيل"'; const msgArea = document.getElementById('ribaMessageArea'); if(msgArea) msgArea.innerHTML = '<div class="flex items-center gap-3 mb-2"><i class="fas fa-scroll text-2xl text-[#B8860B]"></i><h3 class="text-xl font-bold text-[#8B6914]">مركز التحليل الشرعي</h3></div><p class="text-[#4A3E28] leading-relaxed">انقر على إحدى البطاقتين أعلاه لاكتشاف المفهوم.</p>'; const defFooter = document.getElementById('ribaDefFooterText'); if(defFooter) defFooter.textContent = 'انقر على البطاقة لاكتشاف المفهوم'; const typesFooter = document.getElementById('ribaTypesFooterText'); if(typesFooter) typesFooter.textContent = 'انقر على البطاقة لاكتشاف المفهوم'; resetExploration(); document.getElementById('imageBlocRiba')?.classList.add('hidden'); choiceMade = false; }
    function resetRibaLampState() { ribaNaseeahLampVisited = false; const lamp = document.getElementById('ribaNaseeahLamp'); if(lamp) lamp.classList.remove('visited'); }
    function updateRibaBackButton() { const btnText = document.getElementById('backFromRibaModuleBtnText'); if(btnText) btnText.textContent = 'العودة إلى لوحة القيادة الرئيسية'; }
    function checkRibaCardsCompletion() { if (ribaDefCardState >= 3 && ribaTypesCardState >= 3) { const msgArea = document.getElementById('ribaMessageArea'); if(msgArea) msgArea.innerHTML = '<div class="flex items-center gap-3 mb-2"><i class="fas fa-scroll text-2xl text-[#B8860B]"></i><h3 class="text-xl font-bold text-[#8B6914]">صحيح، لكنه مجرد قسم من أقسام الربا وليس كله.</h3></div><p class="text-[#3A3222] leading-relaxed text-lg"><strong class="text-[#B8860B]">📌 للربا قسمان رئيسيان، وأولهما ربا النسيئة.</strong></p><p class="text-[#3A3222] mt-3 leading-relaxed">ربا النسيئة هو <strong>الزيادة المشروطة في مقابل الأجل</strong>.</p><div class="bg-[#FEF6E5] border-r-4 border-[#D4AF37] p-3 mt-3 text-[#3A3222] text-sm">🔑 <strong>معلومة أساسية:</strong> ربا النسيئة محرم بالقرآن الكريم.</div>'; const nextBtn = document.getElementById('ribaNextStepBtn'); if(nextBtn) nextBtn.disabled = false; } }
    function checkBothCardsExplored() { const imageBloc = document.getElementById('imageBlocRiba'); if (ribaDefExplored && ribaTypesExplored) { if(imageBloc) { imageBloc.classList.remove('hidden'); imageBloc.classList.add('animate__animated', 'animate__fadeIn'); } } }
    function resetExploration() { ribaDefExplored = false; ribaTypesExplored = false; const imageBloc = document.getElementById('imageBlocRiba'); if(imageBloc) { imageBloc.classList.add('hidden'); imageBloc.classList.remove('animate__animated', 'animate__fadeIn'); } const bookIconDef = document.getElementById('bookIconRibaDef'), bookIconTypes = document.getElementById('bookIconRibaTypes'); if(bookIconDef) { bookIconDef.classList.remove('explored'); bookIconDef.innerHTML = '<i class="fas fa-book-open"></i>'; } if(bookIconTypes) { bookIconTypes.classList.remove('explored'); bookIconTypes.innerHTML = '<i class="fas fa-book-open"></i>'; } }
    function switchEvidenceTab(tabName) { document.querySelectorAll('#moduleRibaTrainingScreen .evidence-tab').forEach(tab => tab.classList.remove('active')); document.querySelectorAll('#moduleRibaTrainingScreen .evidence-panel').forEach(panel => panel.classList.remove('active')); const activeTab = document.querySelector('#moduleRibaTrainingScreen .evidence-tab[data-tab="' + tabName + '"]'); if (activeTab) activeTab.classList.add('active'); const activePanel = document.getElementById('evidence-' + tabName); if (activePanel) activePanel.classList.add('active'); }
    function reattachEvidenceTabs() { document.querySelectorAll('#moduleRibaTrainingScreen .evidence-tab').forEach(tab => { const newTab = tab.cloneNode(true); tab.parentNode.replaceChild(newTab, tab); newTab.addEventListener('click', function() { const tabName = this.getAttribute('data-tab'); if (tabName) switchEvidenceTab(tabName); }); }); }
    function reattachTransitionChoice() { const choiceCorrect = document.getElementById('choiceCorrectTransition'); if(choiceCorrect) { const newBtn = choiceCorrect.cloneNode(true); choiceCorrect.parentNode.replaceChild(newBtn, choiceCorrect); newBtn.addEventListener('click', function(e) { e.preventDefault(); e.stopPropagation(); if(!choiceMade) { choiceMade = true; showTransitionMoneyExchange(); } }); } }

    // ==========================================
    // MODULE TRANSITION
    // ==========================================
    function updateTransStepDisplay() { document.querySelectorAll('#transitionMoneyExchangeScreen .step-dot').forEach((d, i) => { d.classList.remove('active', 'completed'); if(i < currentTransStep - 1) d.classList.add('completed'); if(i === currentTransStep - 1) d.classList.add('active'); }); const stepCounter = document.getElementById('transStepCounter'); if(stepCounter) stepCounter.textContent = currentTransStep + ' / ' + totalTransSteps; const stepLabel = document.getElementById('transStepLabel'); if(stepLabel) stepLabel.textContent = 'الخطوة ' + currentTransStep + ' من ' + totalTransSteps; document.querySelectorAll('#transitionMoneyExchangeScreen .step-section').forEach(s => s.classList.add('step-hidden')); const currentStepEl = document.getElementById('transStep' + currentTransStep); if(currentStepEl) currentStepEl.classList.remove('step-hidden'); const prevBtn = document.getElementById('transPrevStepBtn'), nextBtn = document.getElementById('transNextStepBtn'); if(prevBtn) prevBtn.disabled = currentTransStep === 1; if(nextBtn) { nextBtn.style.display = currentTransStep === totalTransSteps ? 'none' : 'flex'; } }

    // ==========================================
    // MODULE GHARAR TRAINING
    // ==========================================
    function updateGhararStepDisplay() { for (let i = 1; i <= 8; i++) { const dot = document.getElementById('ghararStepDot' + i); if (dot) { dot.classList.remove('active', 'completed'); } } const dotIntermediate = document.getElementById('ghararStepDotIntermediate'); if (dotIntermediate) dotIntermediate.classList.remove('active', 'completed'); if (ghararCurrentStep <= 3) { for (let i = 1; i < ghararCurrentStep; i++) { const dot = document.getElementById('ghararStepDot' + i); if (dot) dot.classList.add('completed'); } const dot = document.getElementById('ghararStepDot' + ghararCurrentStep); if (dot) dot.classList.add('active'); } else if (ghararCurrentStep === 4) { for (let i = 1; i <= 3; i++) { const dot = document.getElementById('ghararStepDot' + i); if (dot) dot.classList.add('completed'); } if (dotIntermediate) dotIntermediate.classList.add('active'); } else { for (let i = 1; i <= 3; i++) { const dot = document.getElementById('ghararStepDot' + i); if (dot) dot.classList.add('completed'); } if (dotIntermediate) dotIntermediate.classList.add('completed'); for (let i = 4; i < ghararCurrentStep; i++) { const dot = document.getElementById('ghararStepDot' + (i - 1)); if (dot) dot.classList.add('completed'); } const dot = document.getElementById('ghararStepDot' + (ghararCurrentStep - 1)); if (dot) dot.classList.add('active'); } const counter = document.getElementById('ghararStepCounter'); if (counter) counter.textContent = ghararCurrentStep + ' / ' + ghararTotalSteps; const label = document.getElementById('ghararStepLabel'); if (label) label.textContent = 'الخطوة ' + ghararCurrentStep + ' من ' + ghararTotalSteps; const allSteps = ['ghararStep1', 'ghararStep2', 'ghararStep3', 'ghararStepIntermediate', 'ghararStep4', 'ghararStep5', 'ghararStep6', 'ghararStep7', 'ghararStep8']; allSteps.forEach(id => { const el = document.getElementById(id); if(el) el.classList.add('gharar-step-hidden'); }); let stepId; if (ghararCurrentStep <= 3) stepId = 'ghararStep' + ghararCurrentStep; else if (ghararCurrentStep === 4) stepId = 'ghararStepIntermediate'; else stepId = 'ghararStep' + (ghararCurrentStep - 1); const currentStepEl = document.getElementById(stepId); if (currentStepEl) currentStepEl.classList.remove('gharar-step-hidden'); const prevBtn = document.getElementById('ghararPrevStepBtn'), nextBtn = document.getElementById('ghararNextStepBtn'); if (prevBtn) prevBtn.disabled = (ghararCurrentStep === 1); if (nextBtn) { if (ghararCurrentStep === 2 && !(ghararDefCardState >= 3 && ghararTypesCardState >= 3)) { nextBtn.disabled = true; nextBtn.style.display = 'flex'; } else if (ghararCurrentStep === ghararTotalSteps) { nextBtn.style.display = 'none'; } else { nextBtn.disabled = false; nextBtn.style.display = 'flex'; } } }
    function resetGhararCards() { ['ghararDefTitle','ghararTypesTitle'].forEach(id => { const el = document.getElementById(id); if(el) { el.classList.add('card-title-hidden'); el.classList.remove('card-title-visible'); } }); ['ghararDefSubtitle','ghararTypesSubtitle'].forEach(id => { const el = document.getElementById(id); if(el) { el.classList.add('card-subtitle-hidden'); el.classList.remove('card-subtitle-visible'); } }); ['brainstormGhararDefCard','brainstormGhararTypesCard'].forEach(id => { const el = document.getElementById(id); if(el) el.classList.remove('card-revealed','revealed'); }); const defFooter = document.getElementById('ghararDefFooterText'), typesFooter = document.getElementById('ghararTypesFooterText'); if (defFooter) defFooter.textContent = 'انقر على البطاقة لاكتشاف المفهوم'; if (typesFooter) typesFooter.textContent = 'انقر على البطاقة لاكتشاف المفهوم'; const msgArea = document.getElementById('ghararMessageArea'); if (msgArea) msgArea.innerHTML = '<div class="flex items-center gap-3 mb-2"><i class="fas fa-scroll text-2xl text-[#B8860B]"></i><h3 class="text-xl font-bold text-[#8B6914]">مركز التحليل الشرعي</h3></div><p class="text-[#4A3E28] leading-relaxed">انقر على إحدى البطاقتين أعلاه لاكتشاف المفهوم.</p>'; }
    function checkGhararCardsCompletion() { if (ghararDefCardState >= 3 && ghararTypesCardState >= 3) { const msgArea = document.getElementById('ghararMessageArea'); if (msgArea) msgArea.innerHTML = '<div class="flex items-center gap-3 mb-2"><i class="fas fa-scroll text-2xl text-[#B8860B]"></i><h3 class="text-xl font-bold text-[#8B6914]">أحسنت!</h3></div><p class="text-[#3A3222]"><strong>📌 الغرر ينقسم إلى نوعين.</strong></p>'; const nextBtn = document.getElementById('ghararNextStepBtn'); if (nextBtn) nextBtn.disabled = false; } }
    window.switchGhararEvidenceTab = function(tabId) { document.querySelectorAll('#moduleGhararTrainingScreen .evidence-panel').forEach(p => p.classList.remove('active')); document.querySelectorAll('#moduleGhararTrainingScreen .evidence-tab').forEach(t => t.classList.remove('active')); const panel = document.getElementById('evidence-' + tabId); if (panel) panel.classList.add('active'); const tab = document.querySelector('#moduleGhararTrainingScreen .evidence-tab[data-tab="' + tabId + '"]'); if (tab) tab.classList.add('active'); };
    window.toggleGhararModernDetail = function(id) { const el = document.getElementById(id); if (el) { document.querySelectorAll('.gharar-modern-detail').forEach(d => { if (d.id !== id) d.classList.add('hidden'); }); el.classList.toggle('hidden'); } };
    window.hideGhararBadge = function() { const badge = document.getElementById('ghararClickBadge'); if (badge) { badge.style.opacity = '0'; badge.style.transform = 'scale(0.8)'; setTimeout(() => { badge.style.display = 'none'; }, 300); } const lamp = document.getElementById('ghararAnalysisLamp'); if (lamp) lamp.classList.add('visited'); const modal = document.getElementById('ghararMeaningModal'); if (modal) { modal.classList.remove('hidden'); document.body.style.overflow = 'hidden'; } };
    window.toggleGhararAccordion = function(header) { const content = header.nextElementSibling, icon = header.querySelector('.gharar-accordion-icon'), isOpen = !content.classList.contains('hidden'); document.querySelectorAll('.gharar-accordion-content').forEach(c => c.classList.add('hidden')); document.querySelectorAll('.gharar-accordion-icon').forEach(i => i.classList.remove('rotate')); if (!isOpen) { content.classList.remove('hidden'); if(icon) icon.classList.add('rotate'); } };

    // ==========================================
    // TOPICS
    // ==========================================
    function updateDiffStepDisplay() { document.querySelectorAll('.diff-step-dot').forEach((d, i) => { d.classList.toggle('active', i === currentDiffStep - 1); }); const counterEl = document.getElementById('diffStepCounter'); if(counterEl) counterEl.textContent = currentDiffStep + ' / ' + totalDiffSteps; const labelEl = document.getElementById('diffStepLabel'); if(labelEl) labelEl.textContent = 'الخطوة ' + currentDiffStep + ' من ' + totalDiffSteps; document.querySelectorAll('.diff-step-section').forEach(s => s.classList.add('diff-step-hidden')); const stepEl = document.getElementById('diffStep' + currentDiffStep); if(stepEl) stepEl.classList.remove('diff-step-hidden'); const prevBtn = document.getElementById('diffPrevStepBtn'); if(prevBtn) prevBtn.disabled = currentDiffStep === 1; const nextBtn = document.getElementById('diffNextStepBtn'); if(nextBtn) { nextBtn.style.display = currentDiffStep === totalDiffSteps ? 'none' : 'flex'; nextBtn.disabled = currentDiffStep === totalDiffSteps; } }
    function updateShariaStepDisplay() { document.querySelectorAll('.sharia-step-dot').forEach((d, i) => { d.classList.toggle('active', i === currentShariaStep - 1); }); const counterEl = document.getElementById('shariaStepCounter'); if(counterEl) counterEl.textContent = currentShariaStep + ' / ' + totalShariaSteps; const labelEl = document.getElementById('shariaStepLabel'); if(labelEl) labelEl.textContent = 'الخطوة ' + currentShariaStep + ' من ' + totalShariaSteps; document.querySelectorAll('.sharia-step-section').forEach(s => s.classList.add('sharia-step-hidden')); const stepEl = document.getElementById('shariaStep' + currentShariaStep); if(stepEl) stepEl.classList.remove('sharia-step-hidden'); const prevBtn = document.getElementById('shariaPrevStepBtn'); if(prevBtn) prevBtn.disabled = currentShariaStep === 1; const nextBtn = document.getElementById('shariaNextStepBtn'); if(nextBtn) { nextBtn.style.display = currentShariaStep === totalShariaSteps ? 'none' : 'flex'; nextBtn.disabled = currentShariaStep === totalShariaSteps; } }
    function updateRibaBeyouStepDisplay() { document.querySelectorAll('.ribabeyou-step-dot').forEach((d, i) => { d.classList.toggle('active', i === currentRibaBeyouStep - 1); }); const counterEl = document.getElementById('ribaBeyouStepCounter'); if(counterEl) counterEl.textContent = currentRibaBeyouStep + ' / ' + totalRibaBeyouSteps; const labelEl = document.getElementById('ribaBeyouStepLabel'); if(labelEl) labelEl.textContent = 'الخطوة ' + currentRibaBeyouStep + ' من ' + totalRibaBeyouSteps; document.querySelectorAll('.ribabeyou-step-section').forEach(s => s.classList.add('ribabeyou-step-hidden')); const stepEl = document.getElementById('ribaBeyouStep' + currentRibaBeyouStep); if(stepEl) stepEl.classList.remove('ribabeyou-step-hidden'); const prevBtn = document.getElementById('ribaBeyouPrevStepBtn'); if(prevBtn) prevBtn.disabled = currentRibaBeyouStep === 1; const nextBtn = document.getElementById('ribaBeyouNextStepBtn'); if(nextBtn) { nextBtn.style.display = currentRibaBeyouStep === totalRibaBeyouSteps ? 'none' : 'flex'; nextBtn.disabled = currentRibaBeyouStep === totalRibaBeyouSteps; } }

    // ==========================================
    // SIMULATION BAY' AL-INAH
    // ==========================================
    function updateSimulationBackground(stage) { const container = document.querySelector('.simulation-container'); if (!container) return; container.classList.remove('stage-intro-bg', 'stage-trap-bg', 'stage-revelation-bg', 'stage-verdict-bg'); if (stage === 'intro') container.classList.add('stage-intro-bg'); else if (stage === 'trap') container.classList.add('stage-trap-bg'); else if (stage === 'revelation') container.classList.add('stage-revelation-bg'); else if (stage === 'verdict') container.classList.add('stage-verdict-bg'); }
    function resetSimulation() { simCurrentIndex = 0; simStarted = false; simCompleted = false; chatStepCompleted = false; const chatArea = document.getElementById('simChatArea'); if(chatArea) chatArea.innerHTML = '<div style="text-align: center; color: #8B7355; padding: 3rem 1rem;"><i class="fas fa-comments" style="font-size: 3rem; margin-bottom: 1rem; color: rgba(212, 175, 55, 0.4); display: block;"></i><p>انقر على <strong>"ابدأ المحاكاة"</strong></p></div>'; const progressFill = document.getElementById('simProgressFill'); if(progressFill) progressFill.style.width = '0%'; const stepCounter = document.getElementById('simStepCounter'); if(stepCounter) stepCounter.textContent = 'الرسالة 0 / ' + simMessages.length; const completionBadge = document.getElementById('simCompletionBadge'); if(completionBadge) completionBadge.classList.add('hidden'); const analysisZone = document.getElementById('simAnalysisZone'); if(analysisZone) analysisZone.classList.add('hidden'); const startBtn = document.getElementById('simStartBtn'); if(startBtn) { startBtn.disabled = false; startBtn.classList.remove('hidden'); } const nextBtn = document.getElementById('simNextBtn'); if(nextBtn) nextBtn.disabled = true; const resetBtn = document.getElementById('simResetBtn'); if(resetBtn) resetBtn.disabled = true; ['stageIntro', 'stageTrap', 'stageRevelation', 'stageVerdict'].forEach(id => { const el = document.getElementById(id); if(el) el.classList.remove('active', 'completed'); }); const introEl = document.getElementById('stageIntro'); if(introEl) introEl.classList.add('active'); updateSimulationBackground('intro'); }
    function updateSimStages(stage) { ['stageIntro', 'stageTrap', 'stageRevelation', 'stageVerdict'].forEach(id => { const el = document.getElementById(id); if(el) el.classList.remove('active', 'completed'); }); if (stage === 'intro') { const el = document.getElementById('stageIntro'); if(el) el.classList.add('active'); updateSimulationBackground('intro'); } else if (stage === 'trap') { const el1 = document.getElementById('stageIntro'); if(el1) el1.classList.add('completed'); const el2 = document.getElementById('stageTrap'); if(el2) el2.classList.add('active'); updateSimulationBackground('trap'); } else if (stage === 'revelation') { const el1 = document.getElementById('stageIntro'); if(el1) el1.classList.add('completed'); const el2 = document.getElementById('stageTrap'); if(el2) el2.classList.add('completed'); const el3 = document.getElementById('stageRevelation'); if(el3) el3.classList.add('active'); updateSimulationBackground('revelation'); } else if (stage === 'verdict') { const el1 = document.getElementById('stageIntro'); if(el1) el1.classList.add('completed'); const el2 = document.getElementById('stageTrap'); if(el2) el2.classList.add('completed'); const el3 = document.getElementById('stageRevelation'); if(el3) el3.classList.add('completed'); const el4 = document.getElementById('stageVerdict'); if(el4) el4.classList.add('active'); updateSimulationBackground('verdict'); } }
    function addSimMessage(msgObj) { const chatArea = document.getElementById('simChatArea'); if(!chatArea) return; const alignment = msgObj.sender === 'banker' ? 'banker' : (msgObj.sender === 'client' ? 'client' : 'scholar'); let avatarIcon = msgObj.sender === 'banker' ? '🏦' : (msgObj.sender === 'client' ? '👤' : '⚖️'); updateSimStages(msgObj.stage); const div = document.createElement('div'); div.className = 'sim-msg ' + alignment; div.innerHTML = '<div class="sim-avatar">' + avatarIcon + '</div><div class="sim-bubble"><strong>' + msgObj.name + '</strong><p>' + msgObj.text + '</p></div>'; if (chatArea.querySelector('div[style]')) chatArea.innerHTML = ''; chatArea.appendChild(div); chatArea.scrollTop = chatArea.scrollHeight; }
    function showNextSimMessage() { if (simCurrentIndex >= simMessages.length) return; addSimMessage(simMessages[simCurrentIndex]); simCurrentIndex++; const progress = Math.round((simCurrentIndex / simMessages.length) * 100); const progressFill = document.getElementById('simProgressFill'); if(progressFill) progressFill.style.width = progress + '%'; const stepCounter = document.getElementById('simStepCounter'); if(stepCounter) stepCounter.textContent = 'الرسالة ' + simCurrentIndex + ' / ' + simMessages.length; if (simCurrentIndex >= simMessages.length) { simCompleted = true; chatStepCompleted = true; const startBtn = document.getElementById('simStartBtn'); if(startBtn) startBtn.classList.add('hidden'); const nextBtn = document.getElementById('simNextBtn'); if(nextBtn) nextBtn.disabled = true; const resetBtn = document.getElementById('simResetBtn'); if(resetBtn) resetBtn.disabled = false; const completionBadge = document.getElementById('simCompletionBadge'); if(completionBadge) completionBadge.classList.remove('hidden'); const analysisZone = document.getElementById('simAnalysisZone'); if(analysisZone) analysisZone.classList.remove('hidden'); updateInahNextStepButtonState(); } else { const startBtn = document.getElementById('simStartBtn'); if(startBtn) startBtn.classList.add('hidden'); const nextBtn = document.getElementById('simNextBtn'); if(nextBtn) nextBtn.disabled = false; const resetBtn = document.getElementById('simResetBtn'); if(resetBtn) resetBtn.disabled = false; } }
    function startSimulation() { if (simStarted) return; simStarted = true; simCurrentIndex = 0; simCompleted = false; chatStepCompleted = false; const chatArea = document.getElementById('simChatArea'); if(chatArea) chatArea.innerHTML = ''; const progressFill = document.getElementById('simProgressFill'); if(progressFill) progressFill.style.width = '0%'; const stepCounter = document.getElementById('simStepCounter'); if(stepCounter) stepCounter.textContent = 'الرسالة 0 / ' + simMessages.length; const completionBadge = document.getElementById('simCompletionBadge'); if(completionBadge) completionBadge.classList.add('hidden'); const analysisZone = document.getElementById('simAnalysisZone'); if(analysisZone) analysisZone.classList.add('hidden'); const startBtn = document.getElementById('simStartBtn'); if(startBtn) startBtn.disabled = true; const nextBtn = document.getElementById('simNextBtn'); if(nextBtn) nextBtn.disabled = false; const resetBtn = document.getElementById('simResetBtn'); if(resetBtn) resetBtn.disabled = false; ['stageIntro', 'stageTrap', 'stageRevelation', 'stageVerdict'].forEach(id => { const el = document.getElementById(id); if(el) el.classList.remove('active', 'completed'); }); const introEl = document.getElementById('stageIntro'); if(introEl) introEl.classList.add('active'); updateSimulationBackground('intro'); showNextSimMessage(); }
    function updateInahStepDisplay() { document.querySelectorAll('.inah-step-dot').forEach((d, i) => { d.classList.toggle('active', i === currentInahStep - 1); }); const counter = document.getElementById('inahStepCounter'); if(counter) counter.textContent = currentInahStep + ' / ' + totalInahSteps; const label = document.getElementById('inahStepLabel'); if(label) label.textContent = 'الخطوة ' + currentInahStep + ' من ' + totalInahSteps; document.querySelectorAll('.inah-step-section').forEach(s => s.classList.add('inah-step-hidden')); const currentEl = document.getElementById('inahStep' + currentInahStep); if(currentEl) currentEl.classList.remove('inah-step-hidden'); const prevBtn = document.getElementById('inahPrevStepBtn'); if(prevBtn) prevBtn.disabled = currentInahStep === 1; updateInahNextStepButtonState(); }
    function updateInahNextStepButtonState() { const nextBtn = document.getElementById('inahNextStepBtn'); if(nextBtn) { if (currentInahStep === 2 && !chatStepCompleted) { nextBtn.disabled = true; nextBtn.style.display = 'flex'; } else if(currentInahStep === totalInahSteps) { nextBtn.style.display = 'none'; } else { nextBtn.disabled = false; nextBtn.style.display = 'flex'; } } }

    // ==========================================
    // QUIZ AVEC TIMER ET PROGRESSION CONDITIONNELLE
    // ==========================================
    
    // Quiz Unité 1
    function openQuizUnit1() { document.getElementById('quizModalUnit1').classList.remove('hidden'); document.getElementById('quizStartScreenUnit1').classList.remove('hidden'); document.getElementById('quizQuestionsScreenUnit1').classList.add('hidden'); document.getElementById('quizResultScreenUnit1').classList.add('hidden'); stopQuizTimer(); quizAttemptUnit1 = 0; quizPassedUnit1 = false; currentQuizUnit1 = 0; quizSubmittedUnit1 = false; }
    function startQuizUnit1() { document.getElementById('quizStartScreenUnit1').classList.add('hidden'); document.getElementById('quizQuestionsScreenUnit1').classList.remove('hidden'); quizQuestionsUnit1 = selectRandomQuestions(quizQuestionsBankUnit1, 5); currentQuizUnit1 = 0; userAnswersUnit1 = new Array(quizQuestionsUnit1.length).fill(null); quizSubmittedUnit1 = false; renderQuizUnit1(); startQuizTimer(QUIZ_TIME_UNIT1 * quizQuestionsUnit1.length, 'unit1'); const modal = document.getElementById('quizModalUnit1'); if(modal) { const modalContent = modal.querySelector('.overflow-y-auto') || modal.querySelector('.modal-content') || modal.querySelector('div'); if(modalContent) modalContent.scrollTop = 0; } }
    function renderQuizUnit1() { const q = quizQuestionsUnit1[currentQuizUnit1], total = quizQuestionsUnit1.length; document.getElementById('quizQuestionTextUnit1').textContent = q.question; document.getElementById('quizProgressLabelUnit1').textContent = 'السؤال ' + (currentQuizUnit1 + 1) + ' من ' + total; const dotsContainer = document.getElementById('quizDotsContainerUnit1'); if(dotsContainer) { let dotsHTML = ''; for (let i = 0; i < total; i++) { if (i === currentQuizUnit1) dotsHTML += '<span class="w-3 h-3 rounded-full bg-[#D4AF37]"></span>'; else if (userAnswersUnit1[i] !== null) dotsHTML += '<span class="w-3 h-3 rounded-full bg-[#2B6E3C]/60"></span>'; else dotsHTML += '<span class="w-3 h-3 rounded-full bg-[#D4AF37]/30"></span>'; } dotsContainer.innerHTML = dotsHTML; } const container = document.getElementById('quizOptionsContainerUnit1'); container.innerHTML = ''; const labels = ['أ', 'ب', 'ج', 'د']; q.options.forEach((opt, idx) => { const div = document.createElement('div'); let cls = 'quiz-option p-4 rounded-xl flex items-center gap-3 cursor-pointer'; if (userAnswersUnit1[currentQuizUnit1] === idx) cls += ' selected'; if (quizSubmittedUnit1) { if (idx === q.correct) cls += ' correct'; else if (userAnswersUnit1[currentQuizUnit1] === idx && idx !== q.correct) cls += ' incorrect'; } div.className = cls; div.innerHTML = '<span class="w-8 h-8 rounded-full bg-[#FDF6E3] flex items-center justify-center font-bold text-[#B8860B] flex-shrink-0">' + labels[idx] + '</span><span class="text-[#5C4A2A]">' + opt + '</span>'; if (!quizSubmittedUnit1) div.addEventListener('click', function() { userAnswersUnit1[currentQuizUnit1] = idx; renderQuizUnit1(); }); container.appendChild(div); }); document.getElementById('prevQuestionUnit1Btn').disabled = currentQuizUnit1 === 0; const allAnswered = userAnswersUnit1.every(a => a !== null); if (currentQuizUnit1 === total - 1 && allAnswered) { document.getElementById('nextQuestionUnit1Btn').classList.add('hidden'); document.getElementById('submitQuizUnit1Btn').classList.remove('hidden'); } else { document.getElementById('nextQuestionUnit1Btn').classList.remove('hidden'); document.getElementById('submitQuizUnit1Btn').classList.add('hidden'); document.getElementById('nextQuestionUnit1Btn').disabled = currentQuizUnit1 === total - 1; } }
    
    function submitQuizUnit1() {
      try {
        stopQuizTimer(); quizSubmittedUnit1 = true; renderQuizUnit1();
        let correct = 0; userAnswersUnit1.forEach((a, i) => { if (a === quizQuestionsUnit1[i].correct) correct++; }); 
        const total = quizQuestionsUnit1.length; const percent = Math.round((correct / total) * 100);
        document.getElementById('quizQuestionsScreenUnit1').classList.add('hidden'); 
        document.getElementById('quizResultScreenUnit1').classList.remove('hidden'); 
        const icon = document.getElementById('quizResultIconUnit1'); const title = document.getElementById('quizResultTitleUnit1'); const msg = document.getElementById('quizResultMsgUnit1');
        
// Dans submitQuizUnit1(), remplacer la partie des conditions de score par :

// ✅ Nouvelle logique de score
if (percent >= 100) {
    quizPassedUnit1 = true;
    if(icon) icon.innerHTML = '<i class="fas fa-trophy text-[#D4AF37]"></i>';
    if(title) title.textContent = 'ممتاز! أداء رائع';
    if(msg) msg.textContent = 'لقد أظهرت فهماً عميقاً للمحتوى.';
} else if (percent >= 80) {
    quizPassedUnit1 = true;
    if(icon) icon.innerHTML = '<i class="fas fa-star text-[#D4AF37]"></i>';
    if(title) title.textContent = 'جيد جداً';
    if(msg) msg.textContent = 'لديك معرفة جيدة.';
} else if (percent >= 70) {
    quizPassedUnit1 = true;
    if(icon) icon.innerHTML = '<i class="fas fa-check-circle text-[#2B6E3C]"></i>';
    if(title) title.textContent = 'أداؤك مقبول';
    if(msg) msg.textContent = 'لديك أساس يمكن البناء عليه.';
} else if (percent > 30) {
    quizAttemptUnit1++;
    if (quizAttemptUnit1 < 2) {
        if(icon) icon.innerHTML = '<i class="fas fa-redo text-[#B8860B]"></i>';
        if(title) title.textContent = 'دون المطلوب';
        if(msg) msg.textContent = 'تحتاج إلى مراجعة بعض المفاهيم الأساسية. لديك محاولة ثانية.';
    } else {
        if(icon) icon.innerHTML = '<i class="fas fa-book-open text-[#B8860B]"></i>';
        if(title) title.textContent = 'دون المطلوب';
        if(msg) msg.textContent = 'تحتاج إلى مراجعة بعض المفاهيم الأساسية.';
    }
} else {
    if(icon) icon.innerHTML = '<i class="fas fa-redo text-[#B8860B]"></i>';
    if(title) title.textContent = 'تحتاج إلى مراجعة شاملة';
    if(msg) msg.textContent = 'ننصحك بإعادة الاطلاع على المحتوى كاملاً.';
}
        
        const scoreValue = document.getElementById('scoreValueUnit1'); const scorePct = document.getElementById('scorePercentageUnit1'); const scoreCircle = document.getElementById('scoreCircleUnit1');
        if(scoreValue) scoreValue.textContent = correct + '/' + total; if(scorePct) scorePct.textContent = percent + '%'; if(scoreCircle) scoreCircle.style.setProperty('--score-percent', percent + '%');
        
        // ✅ Gestion des boutons
        const retryBtn = document.getElementById('retryQuizUnit1Btn');
        if (retryBtn) {
            if (quizPassedUnit1) {
                retryBtn.textContent = 'المرور إلى المرحلة التالية';
                retryBtn.onclick = function() { closeQuizUnit1(); };
            } else if (percent > 30 && quizAttemptUnit1 < 2) {
                retryBtn.textContent = 'المحاولة الثانية';
                retryBtn.onclick = function() { startQuizUnit1(); };
            } else if (percent > 30 && quizAttemptUnit1 >= 2) {
                retryBtn.textContent = 'العودة إلى المحتوى';
                retryBtn.onclick = function() { closeQuizUnit1(); };
            } else {
                retryBtn.textContent = 'الرجوع للمراجعة';
                retryBtn.onclick = function() { closeQuizUnit1(); };
            }
        }
        
        const feedbackContainer = document.getElementById('quizFeedbackContainerUnit1');
        if(feedbackContainer) { let feedbackHTML = '<h4 class="font-bold text-[#8B6914] mb-3 text-right">تفاصيل الإجابات:</h4>'; for (let i = 0; i < total; i++) { const q = quizQuestionsUnit1[i]; const userAnswer = userAnswersUnit1[i]; const isCorrect = userAnswer === q.correct; const userAnswerText = userAnswer !== null ? q.options[userAnswer] : 'لم تجب'; feedbackHTML += '<div class="mb-3 pb-3 border-b border-[#D4AF37]/20 last:border-b-0"><p class="text-sm font-semibold text-[#2C2416] text-right">' + (isCorrect ? '<i class="fas fa-check-circle text-[#2B6E3C] ml-1"></i>' : '<i class="fas fa-times-circle text-red-500 ml-1"></i>') + ' السؤال ' + (i + 1) + ': ' + q.question + '</p><p class="text-xs text-[#5C4A2A] mt-1 text-right mr-6"><span class="text-[#8B6914] font-semibold">إجابتك:</span> ' + userAnswerText + ' | <span class="text-[#2B6E3C] font-semibold">الإجابة الصحيحة:</span> ' + q.options[q.correct] + '</p><p class="text-xs text-[#5C4A2A] mt-1 text-right mr-6">' + q.feedback + '</p></div>'; } feedbackContainer.innerHTML = feedbackHTML; }
        const modal = document.getElementById('quizModalUnit1'); if(modal) { const modalContent = modal.querySelector('.overflow-y-auto') || modal.querySelector('.modal-content') || modal.querySelector('div'); if(modalContent) setTimeout(() => { modalContent.scrollTop = 0; }, 100); }
      } catch (err) {
        console.error('Erreur lors de la soumission du quiz Unité 1:', err);
        stopQuizTimer();
        const modal = document.getElementById('quizModalUnit1'); if (modal) modal.classList.add('hidden');
        const entrance = document.getElementById('moduleEntranceScreen'); if (entrance) entrance.classList.remove('hidden');
        currentStep = 5; updateStepDisplay(); scrollToTop();
      }
    }
    function closeQuizUnit1() { stopQuizTimer(); document.getElementById('quizModalUnit1').classList.add('hidden'); document.getElementById('moduleEntranceScreen').classList.remove('hidden'); currentStep = 5; updateStepDisplay(); scrollToTop(); }

    // Quiz Unité 2
    function openQuizUnit2() { document.getElementById('quizModalUnit2').classList.remove('hidden'); document.getElementById('quizStartScreenUnit2').classList.remove('hidden'); document.getElementById('quizQuestionsScreenUnit2').classList.add('hidden'); document.getElementById('quizResultScreenUnit2').classList.add('hidden'); stopQuizTimer(); quizAttemptUnit2 = 0; quizPassedUnit2 = false; currentQuizUnit2 = 0; quizSubmittedUnit2 = false; }
    function startQuizUnit2() { document.getElementById('quizStartScreenUnit2').classList.add('hidden'); document.getElementById('quizQuestionsScreenUnit2').classList.remove('hidden'); quizQuestionsUnit2 = selectRandomQuestions(quizQuestionsBankUnit2, 10); currentQuizUnit2 = 0; userAnswersUnit2 = new Array(quizQuestionsUnit2.length).fill(null); quizSubmittedUnit2 = false; renderQuizUnit2(); startQuizTimer(QUIZ_TIME_UNIT2 * quizQuestionsUnit2.length, 'unit2'); const modal = document.getElementById('quizModalUnit2'); if(modal) { const modalContent = modal.querySelector('.overflow-y-auto') || modal.querySelector('.modal-content') || modal.querySelector('div'); if(modalContent) modalContent.scrollTop = 0; } }
    function renderQuizUnit2() { const q = quizQuestionsUnit2[currentQuizUnit2], total = quizQuestionsUnit2.length; document.getElementById('quizQuestionTextUnit2').textContent = q.question; document.getElementById('quizProgressLabelUnit2').textContent = 'السؤال ' + (currentQuizUnit2 + 1) + ' من ' + total; const dotsContainer = document.getElementById('quizDotsContainerUnit2'); if(dotsContainer) { let dotsHTML = ''; for (let i = 0; i < total; i++) { if (i === currentQuizUnit2) dotsHTML += '<span class="w-3 h-3 rounded-full bg-[#D4AF37]"></span>'; else if (userAnswersUnit2[i] !== null) dotsHTML += '<span class="w-3 h-3 rounded-full bg-[#2B6E3C]/60"></span>'; else dotsHTML += '<span class="w-3 h-3 rounded-full bg-[#D4AF37]/30"></span>'; } dotsContainer.innerHTML = dotsHTML; } const container = document.getElementById('quizOptionsContainerUnit2'); container.innerHTML = ''; const labels = ['أ', 'ب', 'ج', 'د']; q.options.forEach((opt, idx) => { const div = document.createElement('div'); let cls = 'quiz-option p-4 rounded-xl flex items-center gap-3 cursor-pointer'; if (userAnswersUnit2[currentQuizUnit2] === idx) cls += ' selected'; if (quizSubmittedUnit2) { if (idx === q.correct) cls += ' correct'; else if (userAnswersUnit2[currentQuizUnit2] === idx && idx !== q.correct) cls += ' incorrect'; } div.className = cls; div.innerHTML = '<span class="w-8 h-8 rounded-full bg-[#FDF6E3] flex items-center justify-center font-bold text-[#B8860B] flex-shrink-0">' + labels[idx] + '</span><span class="text-[#5C4A2A]">' + opt + '</span>'; if (!quizSubmittedUnit2) div.addEventListener('click', function() { userAnswersUnit2[currentQuizUnit2] = idx; renderQuizUnit2(); }); container.appendChild(div); }); document.getElementById('prevQuestionUnit2Btn').disabled = currentQuizUnit2 === 0; const allAnswered = userAnswersUnit2.every(a => a !== null); if (currentQuizUnit2 === total - 1 && allAnswered) { document.getElementById('nextQuestionUnit2Btn').classList.add('hidden'); document.getElementById('submitQuizUnit2Btn').classList.remove('hidden'); } else { document.getElementById('nextQuestionUnit2Btn').classList.remove('hidden'); document.getElementById('submitQuizUnit2Btn').classList.add('hidden'); document.getElementById('nextQuestionUnit2Btn').disabled = currentQuizUnit2 === total - 1; } }
    
    function submitQuizUnit2() {
      try {
        stopQuizTimer(); quizSubmittedUnit2 = true; renderQuizUnit2();
        let correct = 0; userAnswersUnit2.forEach((a, i) => { if (a === quizQuestionsUnit2[i].correct) correct++; }); 
        const total = quizQuestionsUnit2.length; const percent = Math.round((correct / total) * 100);
        document.getElementById('quizQuestionsScreenUnit2').classList.add('hidden'); 
        document.getElementById('quizResultScreenUnit2').classList.remove('hidden'); 
        const icon = document.getElementById('quizResultIconUnit2'); const title = document.getElementById('quizResultTitleUnit2'); const msg = document.getElementById('quizResultMsgUnit2');
        
// Dans submitQuizUnit2(), remplacer la partie des conditions de score par :

if (percent >= 100) {
    quizPassedUnit2 = true;
    if(icon) icon.innerHTML = '<i class="fas fa-trophy text-[#D4AF37]"></i>';
    if(title) title.textContent = 'ممتاز! أداء رائع';
    if(msg) msg.textContent = 'لقد أظهرت فهماً عميقاً لأحكام الربا وأنواعه.';
} else if (percent >= 80) {
    quizPassedUnit2 = true;
    if(icon) icon.innerHTML = '<i class="fas fa-star text-[#D4AF37]"></i>';
    if(title) title.textContent = 'جيد جداً';
    if(msg) msg.textContent = 'لديك معرفة جيدة بأحكام الربا.';
} else if (percent >= 70) {
    quizPassedUnit2 = true;
    if(icon) icon.innerHTML = '<i class="fas fa-check-circle text-[#2B6E3C]"></i>';
    if(title) title.textContent = 'أداؤك مقبول';
    if(msg) msg.textContent = 'لديك أساس يمكن البناء عليه في أحكام الربا.';
} else if (percent > 30) {
    quizAttemptUnit2++;
    if (quizAttemptUnit2 < 2) {
        if(icon) icon.innerHTML = '<i class="fas fa-redo text-[#B8860B]"></i>';
        if(title) title.textContent = 'دون المطلوب';
        if(msg) msg.textContent = 'تحتاج إلى مراجعة بعض مفاهيم الربا وأنواعه. لديك محاولة ثانية.';
    } else {
        if(icon) icon.innerHTML = '<i class="fas fa-book-open text-[#B8860B]"></i>';
        if(title) title.textContent = 'دون المطلوب';
        if(msg) msg.textContent = 'تحتاج إلى مراجعة بعض مفاهيم الربا وأنواعه.';
    }
} else {
    if(icon) icon.innerHTML = '<i class="fas fa-redo text-[#B8860B]"></i>';
    if(title) title.textContent = 'تحتاج إلى مراجعة شاملة';
    if(msg) msg.textContent = 'ننصحك بإعادة الاطلاع على محتوى الوحدة الثانية كاملاً.';
}
        
        const scoreValue = document.getElementById('scoreValueUnit2'); const scorePct = document.getElementById('scorePercentageUnit2'); const scoreCircle = document.getElementById('scoreCircleUnit2');
        if(scoreValue) scoreValue.textContent = correct + '/' + total; if(scorePct) scorePct.textContent = percent + '%'; if(scoreCircle) scoreCircle.style.setProperty('--score-percent', percent + '%');
        
        const retryBtn = document.getElementById('retryQuizUnit2Btn');
        if (retryBtn) { if (quizPassedUnit2) { retryBtn.textContent = 'المرور إلى المرحلة التالية'; retryBtn.onclick = function() { closeQuizUnit2(); }; } else if (percent > 30 && quizAttemptUnit2 < 2) { retryBtn.textContent = 'المحاولة الثانية'; retryBtn.onclick = function() { startQuizUnit2(); }; } else if (percent > 30 && quizAttemptUnit2 >= 2) { retryBtn.textContent = 'العودة إلى المحتوى'; retryBtn.onclick = function() { closeQuizUnit2(); }; } else { retryBtn.textContent = 'الرجوع للمراجعة'; retryBtn.onclick = function() { closeQuizUnit2(); }; } }
        
        const feedbackContainer = document.getElementById('quizFeedbackContainerUnit2');
        if(feedbackContainer) { let feedbackHTML = '<h4 class="font-bold text-[#8B6914] mb-3 text-right">تفاصيل الإجابات:</h4>'; for (let i = 0; i < total; i++) { const q = quizQuestionsUnit2[i]; const userAnswer = userAnswersUnit2[i]; const isCorrect = userAnswer === q.correct; const userAnswerText = userAnswer !== null ? q.options[userAnswer] : 'لم تجب'; feedbackHTML += '<div class="mb-3 pb-3 border-b border-[#D4AF37]/20 last:border-b-0"><p class="text-sm font-semibold text-[#2C2416] text-right">' + (isCorrect ? '<i class="fas fa-check-circle text-[#2B6E3C] ml-1"></i>' : '<i class="fas fa-times-circle text-red-500 ml-1"></i>') + ' السؤال ' + (i + 1) + ': ' + q.question + '</p><p class="text-xs text-[#5C4A2A] mt-1 text-right mr-6"><span class="text-[#8B6914] font-semibold">إجابتك:</span> ' + userAnswerText + ' | <span class="text-[#2B6E3C] font-semibold">الإجابة الصحيحة:</span> ' + q.options[q.correct] + '</p><p class="text-xs text-[#5C4A2A] mt-1 text-right mr-6">' + q.feedback + '</p></div>'; } feedbackContainer.innerHTML = feedbackHTML; }
        const modal = document.getElementById('quizModalUnit2'); if(modal) { const modalContent = modal.querySelector('.overflow-y-auto') || modal.querySelector('.modal-content') || modal.querySelector('div'); if(modalContent) setTimeout(() => { modalContent.scrollTop = 0; }, 100); }
      } catch (err) {
        console.error('Erreur lors de la soumission du quiz Unité 2:', err);
        stopQuizTimer();
        const modal = document.getElementById('quizModalUnit2'); if (modal) modal.classList.add('hidden');
        const ribaScreen = document.getElementById('moduleRibaTrainingScreen'); if (ribaScreen) ribaScreen.classList.remove('hidden');
        ribaCurrentStep = 6; updateRibaStepDisplay(); scrollToTop();
      }
    }
    function closeQuizUnit2() { stopQuizTimer(); document.getElementById('quizModalUnit2').classList.add('hidden'); document.getElementById('moduleRibaTrainingScreen').classList.remove('hidden'); ribaCurrentStep = 6; updateRibaStepDisplay(); scrollToTop(); }

    // Quiz Gharar
    function openQuizGharar() { document.getElementById('quizModalGharar').classList.remove('hidden'); document.getElementById('quizStartScreenGharar').classList.remove('hidden'); document.getElementById('quizQuestionsScreenGharar').classList.add('hidden'); document.getElementById('quizResultScreenGharar').classList.add('hidden'); stopQuizTimer(); quizAttemptGharar = 0; quizPassedGharar = false; currentQuizGharar = 0; quizSubmittedGharar = false; }
    function startQuizGharar() { document.getElementById('quizStartScreenGharar').classList.add('hidden'); document.getElementById('quizQuestionsScreenGharar').classList.remove('hidden'); quizQuestionsGharar = selectRandomQuestions(quizQuestionsBankGharar, 10); currentQuizGharar = 0; userAnswersGharar = new Array(quizQuestionsGharar.length).fill(null); quizSubmittedGharar = false; renderQuizGharar(); startQuizTimer(QUIZ_TIME_GHARAR * quizQuestionsGharar.length, 'gharar'); const modal = document.getElementById('quizModalGharar'); if(modal) { const modalContent = modal.querySelector('.overflow-y-auto') || modal.querySelector('.modal-content') || modal.querySelector('div'); if(modalContent) modalContent.scrollTop = 0; } }
    function renderQuizGharar() { const q = quizQuestionsGharar[currentQuizGharar], total = quizQuestionsGharar.length; document.getElementById('quizQuestionTextGharar').textContent = q.question; document.getElementById('quizProgressLabelGharar').textContent = 'السؤال ' + (currentQuizGharar + 1) + ' من ' + total; const dotsContainer = document.getElementById('quizDotsContainerGharar'); if(dotsContainer) { let dotsHTML = ''; for (let i = 0; i < total; i++) { if (i === currentQuizGharar) dotsHTML += '<span class="w-3 h-3 rounded-full bg-[#D4AF37]"></span>'; else if (userAnswersGharar[i] !== null) dotsHTML += '<span class="w-3 h-3 rounded-full bg-[#2B6E3C]/60"></span>'; else dotsHTML += '<span class="w-3 h-3 rounded-full bg-[#D4AF37]/30"></span>'; } dotsContainer.innerHTML = dotsHTML; } const container = document.getElementById('quizOptionsContainerGharar'); container.innerHTML = ''; const labels = ['أ', 'ب', 'ج', 'د']; q.options.forEach((opt, idx) => { const div = document.createElement('div'); let cls = 'quiz-option p-4 rounded-xl flex items-center gap-3 cursor-pointer'; if (userAnswersGharar[currentQuizGharar] === idx) cls += ' selected'; if (quizSubmittedGharar) { if (idx === q.correct) cls += ' correct'; else if (userAnswersGharar[currentQuizGharar] === idx && idx !== q.correct) cls += ' incorrect'; } div.className = cls; div.innerHTML = '<span class="w-8 h-8 rounded-full bg-[#FDF6E3] flex items-center justify-center font-bold text-[#B8860B] flex-shrink-0">' + labels[idx] + '</span><span class="text-[#5C4A2A]">' + opt + '</span>'; if (!quizSubmittedGharar) div.addEventListener('click', function() { userAnswersGharar[currentQuizGharar] = idx; renderQuizGharar(); }); container.appendChild(div); }); document.getElementById('prevQuestionGhararBtn').disabled = currentQuizGharar === 0; const allAnswered = userAnswersGharar.every(a => a !== null); if (currentQuizGharar === total - 1 && allAnswered) { document.getElementById('nextQuestionGhararBtn').classList.add('hidden'); document.getElementById('submitQuizGhararBtn').classList.remove('hidden'); } else { document.getElementById('nextQuestionGhararBtn').classList.remove('hidden'); document.getElementById('submitQuizGhararBtn').classList.add('hidden'); document.getElementById('nextQuestionGhararBtn').disabled = currentQuizGharar === total - 1; } }
    
    function submitQuizGharar() {
      try {
        stopQuizTimer(); quizSubmittedGharar = true; renderQuizGharar();
        let correct = 0; userAnswersGharar.forEach((ans, i) => { if (ans === quizQuestionsGharar[i].correct) correct++; }); 
        const total = quizQuestionsGharar.length; const percent = Math.round((correct / total) * 100);
        document.getElementById('quizQuestionsScreenGharar').classList.add('hidden'); 
        document.getElementById('quizResultScreenGharar').classList.remove('hidden'); 
        const icon = document.getElementById('quizResultIconGharar'); const title = document.getElementById('quizResultTitleGharar'); const msg = document.getElementById('quizResultMsgGharar');
        
// Dans submitQuizGharar(), remplacer la partie des conditions de score par :

if (percent >= 100) {
    quizPassedGharar = true;
    if(icon) icon.innerHTML = '<i class="fas fa-trophy text-[#D4AF37]"></i>';
    if(title) title.textContent = 'ممتاز! أداء رائع';
    if(msg) msg.textContent = 'لقد أظهرت فهماً عميقاً لأحكام الغرر وأنواعه.';
} else if (percent >= 80) {
    quizPassedGharar = true;
    if(icon) icon.innerHTML = '<i class="fas fa-star text-[#D4AF37]"></i>';
    if(title) title.textContent = 'جيد جداً';
    if(msg) msg.textContent = 'لديك معرفة جيدة بأحكام الغرر.';
} else if (percent >= 70) {
    quizPassedGharar = true;
    if(icon) icon.innerHTML = '<i class="fas fa-check-circle text-[#2B6E3C]"></i>';
    if(title) title.textContent = 'أداؤك مقبول';
    if(msg) msg.textContent = 'لديك أساس يمكن البناء عليه في أحكام الغرر.';
} else if (percent > 30) {
    quizAttemptGharar++;
    if (quizAttemptGharar < 2) {
        if(icon) icon.innerHTML = '<i class="fas fa-redo text-[#B8860B]"></i>';
        if(title) title.textContent = 'دون المطلوب';
        if(msg) msg.textContent = 'تحتاج إلى مراجعة بعض مفاهيم الغرر وأنواعه. لديك محاولة ثانية.';
    } else {
        if(icon) icon.innerHTML = '<i class="fas fa-book-open text-[#B8860B]"></i>';
        if(title) title.textContent = 'دون المطلوب';
        if(msg) msg.textContent = 'تحتاج إلى مراجعة بعض مفاهيم الغرر وأنواعه.';
    }
} else {
    if(icon) icon.innerHTML = '<i class="fas fa-redo text-[#B8860B]"></i>';
    if(title) title.textContent = 'تحتاج إلى مراجعة شاملة';
    if(msg) msg.textContent = 'ننصحك بإعادة الاطلاع على محتوى وحدة الغرر كاملاً.';
}
        
        const scoreValue = document.getElementById('scoreValueGharar'); const scorePct = document.getElementById('scorePercentageGharar'); const scoreCircle = document.getElementById('scoreCircleGharar');
        if(scoreValue) scoreValue.textContent = correct + '/' + total; if(scorePct) scorePct.textContent = percent + '%'; if(scoreCircle) scoreCircle.style.setProperty('--score-percent', percent + '%');
        
        const retryBtn = document.getElementById('retryQuizGhararBtn');
        if (retryBtn) { if (quizPassedGharar) { retryBtn.textContent = 'المرور إلى المرحلة التالية'; retryBtn.onclick = function() { closeQuizGharar(); }; } else if (percent > 30 && quizAttemptGharar < 2) { retryBtn.textContent = 'المحاولة الثانية'; retryBtn.onclick = function() { startQuizGharar(); }; } else if (percent > 30 && quizAttemptGharar >= 2) { retryBtn.textContent = 'العودة إلى المحتوى'; retryBtn.onclick = function() { closeQuizGharar(); }; } else { retryBtn.textContent = 'الرجوع للمراجعة'; retryBtn.onclick = function() { closeQuizGharar(); }; } }
        
        const feedbackContainer = document.getElementById('quizFeedbackContainerGharar');
        if(feedbackContainer) { let feedbackHTML = '<h4 class="font-bold text-[#8B6914] mb-3 text-right">تفاصيل الإجابات:</h4>'; for (let i = 0; i < total; i++) { const q = quizQuestionsGharar[i]; const userAnswer = userAnswersGharar[i]; const isCorrect = userAnswer === q.correct; const userAnswerText = userAnswer !== null ? q.options[userAnswer] : 'لم تجب'; feedbackHTML += '<div class="mb-3 pb-3 border-b border-[#D4AF37]/20 last:border-b-0"><p class="text-sm font-semibold text-[#2C2416] text-right">' + (isCorrect ? '<i class="fas fa-check-circle text-[#2B6E3C] ml-1"></i>' : '<i class="fas fa-times-circle text-red-500 ml-1"></i>') + ' السؤال ' + (i + 1) + ': ' + q.question + '</p><p class="text-xs text-[#5C4A2A] mt-1 text-right mr-6"><span class="text-[#8B6914] font-semibold">إجابتك:</span> ' + userAnswerText + ' | <span class="text-[#2B6E3C] font-semibold">الإجابة الصحيحة:</span> ' + q.options[q.correct] + '</p><p class="text-xs text-[#5C4A2A] mt-1 text-right mr-6">' + (q.feedback || 'لا يوجد شرح إضافي') + '</p></div>'; } feedbackContainer.innerHTML = feedbackHTML; }
        const modal = document.getElementById('quizModalGharar'); if(modal) { const modalContent = modal.querySelector('.overflow-y-auto') || modal.querySelector('.modal-content') || modal.querySelector('div'); if(modalContent) setTimeout(() => { modalContent.scrollTop = 0; }, 100); }
      } catch (err) {
        console.error('Erreur lors de la soumission du quiz Gharar:', err);
        stopQuizTimer();
        const modal = document.getElementById('quizModalGharar'); if (modal) modal.classList.add('hidden');
        const ghararScreen = document.getElementById('moduleGhararTrainingScreen'); if (ghararScreen) ghararScreen.classList.remove('hidden');
        ghararCurrentStep = ghararTotalSteps; updateGhararStepDisplay(); scrollToTop();
      }
    }
    function closeQuizGharar() { stopQuizTimer(); document.getElementById('quizModalGharar').classList.add('hidden'); document.getElementById('moduleGhararTrainingScreen').classList.remove('hidden'); ghararCurrentStep = ghararTotalSteps; updateGhararStepDisplay(); scrollToTop(); }

    // ==========================================
    // 10 SCÉNARIOS
    // ==========================================
    function loadCase(index) { if (index >= scenarios.length) { showFinalScreen(); return; } scenarioCurrentIndex = index; const s = scenarios[index]; scenarioCurrentStep = 'presentation'; scenarioInitialJudgment = null; scenarioUserImmediacy = "not-required"; scenarioUserEquality = "not-required"; const immediacyCard = document.getElementById('immediacyCard'); const equalityCard = document.getElementById('equalityCard'); if(immediacyCard) immediacyCard.classList.remove('glow-pulse'); if(equalityCard) equalityCard.classList.remove('glow-pulse'); const caseIcon = document.getElementById('caseIcon'); const caseTitle = document.getElementById('caseTitle'); const caseProposition = document.getElementById('caseProposition'); const levelDisplay = document.getElementById('levelDisplay'); const difficultyStars = document.getElementById('difficultyStars'); const caseIndicator = document.getElementById('caseIndicator'); if(caseIcon) caseIcon.textContent = s.icon; if(caseTitle) caseTitle.textContent = s.title; if(caseProposition) caseProposition.textContent = s.proposition; if(levelDisplay) levelDisplay.textContent = s.difficulty; if(difficultyStars) difficultyStars.innerHTML = Array(s.difficulty).fill('◆').join(''); if(caseIndicator) caseIndicator.textContent = `الحالة ${index + 1} من ١٠`; const badge = document.getElementById('genreBadge'); if (badge) { if (s.sameGenre) { badge.innerHTML = '<span class="w-2 h-2 rounded-full bg-red-500 animate-pulse"></span> نفس الجنس'; badge.className = 'inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold bg-red-50 text-red-600 border border-red-200'; } else { badge.innerHTML = '<span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> جنسان مختلفان'; badge.className = 'inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold bg-emerald-50 text-emerald-600 border border-emerald-200'; } } const stepPresentation = document.getElementById('stepPresentation'); const stepParameterization = document.getElementById('stepParameterization'); const stepResult = document.getElementById('stepResult'); const stepFinal = document.getElementById('stepFinal'); const step1Feedback = document.getElementById('step1Feedback'); const step2Feedback = document.getElementById('step2Feedback'); const judgmentPrompt = document.getElementById('judgmentPrompt'); if(stepPresentation) stepPresentation.classList.remove('hidden'); if(stepParameterization) stepParameterization.classList.add('hidden'); if(stepResult) stepResult.classList.add('hidden'); if(stepFinal) stepFinal.classList.add('hidden'); if(step1Feedback) step1Feedback.classList.add('hidden'); if(step2Feedback) step2Feedback.classList.add('hidden'); if(judgmentPrompt) { judgmentPrompt.textContent = 'احكم بصحتها شرعاً'; judgmentPrompt.className = 'text-sm font-bold text-[#8B7355] mb-5'; } const btnHalal = document.getElementById('btnHalal'); const btnHaram = document.getElementById('btnHaram'); if(btnHalal) btnHalal.setAttribute('data-state', 'idle'); if(btnHaram) btnHaram.setAttribute('data-state', 'idle'); setImmediacyState("not-required"); setEqualityState("not-required"); const correctCountEl = document.getElementById('correctCount'); const progressFill = document.getElementById('progressFill'); if(correctCountEl) correctCountEl.textContent = scenarioCorrectCount; if(progressFill) progressFill.style.width = ((index + 1) / scenarios.length * 100) + '%'; }

    window.handleInitialJudgment = function(choice) { if (scenarioCurrentStep !== 'presentation') return; const s = scenarios[scenarioCurrentIndex]; scenarioInitialJudgment = choice; if (choice === s.correctInitial) { scenarioCurrentStep = 'result'; scenarioCorrectCount++; const btn = choice === 'halal' ? document.getElementById('btnHalal') : document.getElementById('btnHaram'); if(btn) btn.setAttribute('data-state', 'selected'); const stepPresentation = document.getElementById('stepPresentation'); if(stepPresentation) stepPresentation.classList.add('hidden'); const resultDiv = document.getElementById('resultContent'); if(resultDiv) { resultDiv.innerHTML = '<div class="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-6 animate-popIn"><span class="text-5xl mb-3 block">✅</span><p class="text-emerald-700 font-extrabold text-lg mb-2">' + (choice === 'halal' ? 'جائزة - إصابة موفقة' : 'ممنوعة - إصابة موفقة') + '</p><p class="text-[#5C4A2A] text-sm leading-relaxed">' + s.successMsg + '</p></div>'; } const stepResult = document.getElementById('stepResult'); if(stepResult) stepResult.classList.remove('hidden'); launchConfetti(); } else { scenarioCurrentStep = 'parameterization'; const btn = choice === 'halal' ? document.getElementById('btnHalal') : document.getElementById('btnHaram'); if(btn) { btn.setAttribute('data-state', 'wrong'); setTimeout(() => btn.setAttribute('data-state', 'idle'), 700); } const step1Feedback = document.getElementById('step1Feedback'); if(step1Feedback) { step1Feedback.innerHTML = '<div class="bg-amber-50 border-2 border-amber-200 rounded-2xl p-4 animate-shake"><p class="text-amber-800 font-extrabold text-sm">⚠️ ليس تماماً... ' + s.hintMsg + '</p><p class="text-[10px] text-amber-600 mt-1">اضبط الشروط لتكون المبادلة صحيحة شرعاً</p></div>'; step1Feedback.classList.remove('hidden'); } const judgmentPrompt = document.getElementById('judgmentPrompt'); if(judgmentPrompt) { judgmentPrompt.textContent = 'اضبط الشروط لتكون المبادلة صحيحة شرعاً'; judgmentPrompt.className = 'text-sm font-bold text-[#B8860B] mb-5'; } const stepParameterization = document.getElementById('stepParameterization'); if(stepParameterization) { stepParameterization.classList.remove('hidden'); stepParameterization.classList.add('animate-slideDown'); } const step2Feedback = document.getElementById('step2Feedback'); if(step2Feedback) step2Feedback.classList.add('hidden'); if (s.correctInitial === 'halal') { setImmediacyState(s.correctImmediacy); setEqualityState(s.correctEquality); } else { setImmediacyState(s.defaultImmediacy); setEqualityState(s.defaultEquality); } const stepParam = document.getElementById('stepParameterization'); if(stepParam) { setTimeout(() => { stepParam.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 150); } } const correctCountEl = document.getElementById('correctCount'); if(correctCountEl) correctCountEl.textContent = scenarioCorrectCount; };
    window.toggleImmediacy = function() { if (scenarioCurrentStep !== 'parameterization') return; const newState = scenarioUserImmediacy === "not-required" ? "required" : "not-required"; setImmediacyState(newState); const immediacyCard = document.getElementById('immediacyCard'); if(immediacyCard) immediacyCard.classList.remove('glow-pulse'); };
    function setImmediacyState(state) { scenarioUserImmediacy = state; const toggle = document.getElementById('immediacyToggle'); const knob = document.getElementById('immediacyKnob'); const knobIcon = document.getElementById('immediacyKnobIcon'); const dot = document.getElementById('immediacyDot'); const status = document.getElementById('immediacyStatus'); const labelNot = document.getElementById('immediacyLabelNot'); const labelReq = document.getElementById('immediacyLabelReq'); if(toggle) toggle.setAttribute('data-state', state); if (state === "required") { if(knob) { knob.style.left = '70%'; knob.style.borderColor = '#fca5a5'; } if(knobIcon) { knobIcon.className = 'fas fa-handshake text-lg'; knobIcon.style.color = '#ef4444'; } if(dot) dot.className = 'w-2.5 h-2.5 rounded-full bg-red-500 shadow-lg shadow-red-300 transition-all duration-500'; if(status) { status.textContent = 'الفورية مطلوبة'; status.className = 'text-xs font-bold text-red-600'; } if(labelReq) labelReq.style.cssText = 'color: #dc2626; font-weight: 900;'; if(labelNot) labelNot.style.cssText = 'color: #9ca3af;'; } else { if(knob) { knob.style.left = '30%'; knob.style.borderColor = '#6ee7b7'; } if(knobIcon) { knobIcon.className = 'fas fa-handshake-slash text-lg'; knobIcon.style.color = '#10b981'; } if(dot) dot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-lg shadow-emerald-300 transition-all duration-500'; if(status) { status.textContent = 'الفورية غير مطلوبة'; status.className = 'text-xs font-bold text-emerald-600'; } if(labelNot) labelNot.style.cssText = 'color: #059669; font-weight: 900;'; if(labelReq) labelReq.style.cssText = 'color: #9ca3af;'; } }
    window.toggleEquality = function() { if (scenarioCurrentStep !== 'parameterization') return; const newState = scenarioUserEquality === "not-required" ? "required" : "not-required"; setEqualityState(newState); const equalityCard = document.getElementById('equalityCard'); if(equalityCard) equalityCard.classList.remove('glow-pulse'); };
    function setEqualityState(state) { scenarioUserEquality = state; const toggle = document.getElementById('equalityToggle'); const knob = document.getElementById('equalityKnob'); const knobIcon = document.getElementById('equalityKnobIcon'); const dot = document.getElementById('equalityDot'); const status = document.getElementById('equalityStatus'); const labelNot = document.getElementById('equalityLabelNot'); const labelReq = document.getElementById('equalityLabelReq'); if(toggle) toggle.setAttribute('data-state', state); if (state === "required") { if(knob) { knob.style.left = '70%'; knob.style.borderColor = '#fca5a5'; } if(knobIcon) { knobIcon.className = 'fas fa-scale-balanced text-lg'; knobIcon.style.color = '#ef4444'; } if(dot) dot.className = 'w-2.5 h-2.5 rounded-full bg-red-500 shadow-lg shadow-red-300 transition-all duration-500'; if(status) { status.textContent = 'التساوي مطلوب'; status.className = 'text-xs font-bold text-red-600'; } if(labelReq) labelReq.style.cssText = 'color: #dc2626; font-weight: 900;'; if(labelNot) labelNot.style.cssText = 'color: #9ca3af;'; } else { if(knob) { knob.style.left = '30%'; knob.style.borderColor = '#6ee7b7'; } if(knobIcon) { knobIcon.className = 'fas fa-scale-unbalanced text-lg'; knobIcon.style.color = '#10b981'; } if(dot) dot.className = 'w-2.5 h-2.5 rounded-full bg-emerald-500 shadow-lg shadow-emerald-300 transition-all duration-500'; if(status) { status.textContent = 'التساوي غير مطلوب'; status.className = 'text-xs font-bold text-emerald-600'; } if(labelNot) labelNot.style.cssText = 'color: #059669; font-weight: 900;'; if(labelReq) labelReq.style.cssText = 'color: #9ca3af;'; } }
    window.validateParameterization = function() { if (scenarioCurrentStep !== 'parameterization') return; const s = scenarios[scenarioCurrentIndex]; const isImmediacyCorrect = scenarioUserImmediacy === s.correctImmediacy; const isEqualityCorrect = scenarioUserEquality === s.correctEquality; const fb = document.getElementById('step2Feedback'); const immediacyCard = document.getElementById('immediacyCard'); const equalityCard = document.getElementById('equalityCard'); if (isImmediacyCorrect && isEqualityCorrect) { scenarioCurrentStep = 'result'; scenarioCorrectCount++; if(immediacyCard) immediacyCard.classList.remove('glow-pulse'); if(equalityCard) equalityCard.classList.remove('glow-pulse'); if(fb) { fb.innerHTML = '<div class="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-4 animate-popIn"><p class="text-emerald-700 font-extrabold text-sm">✅ تم التصحيح بنجاح</p></div>'; fb.classList.remove('hidden'); } setTimeout(() => { const stepPresentation = document.getElementById('stepPresentation'); const stepParameterization = document.getElementById('stepParameterization'); if(stepPresentation) stepPresentation.classList.add('hidden'); if(stepParameterization) stepParameterization.classList.add('hidden'); const resultDiv = document.getElementById('resultContent'); if(resultDiv) { resultDiv.innerHTML = '<div class="bg-emerald-50 border-2 border-emerald-200 rounded-2xl p-6 animate-popIn"><span class="text-5xl mb-3 block">✅</span><p class="text-emerald-700 font-extrabold text-lg mb-2">تم التصحيح - المبادلة أصبحت جائزة</p><p class="text-[#5C4A2A] text-sm leading-relaxed">' + s.successMsg + '</p></div>'; } const stepResult = document.getElementById('stepResult'); if(stepResult) stepResult.classList.remove('hidden'); launchConfetti(); if(stepResult) { stepResult.scrollIntoView({ behavior: 'smooth', block: 'center' }); } }, 800); } else { let errorDetails = ''; if (!isImmediacyCorrect) { errorDetails += '<span class="text-red-600">• الفورية : ' + (s.correctImmediacy === 'required' ? 'يجب أن تكون مطلوبة' : 'يجب ألا تكون مطلوبة') + '</span><br>'; if(immediacyCard) immediacyCard.classList.add('glow-pulse'); } else { if(immediacyCard) immediacyCard.classList.remove('glow-pulse'); } if (!isEqualityCorrect) { errorDetails += '<span class="text-red-600">• التساوي : ' + (s.correctEquality === 'required' ? 'يجب أن يكون مطلوباً' : 'يجب ألا يكون مطلوباً') + '</span><br>'; if(equalityCard) equalityCard.classList.add('glow-pulse'); } else { if(equalityCard) equalityCard.classList.remove('glow-pulse'); } if(fb) { fb.innerHTML = '<div class="bg-red-50 border-2 border-red-200 rounded-2xl p-4 animate-shake"><p class="text-red-700 font-extrabold text-sm mb-2">⚠️ لم يتم التصحيح بالكامل بعد</p><p class="text-xs leading-relaxed">' + errorDetails + '</p><p class="text-[10px] text-red-500 mt-2">🔄 حاول تعديل الشروط مرة أخرى</p></div>'; fb.classList.remove('hidden'); setTimeout(() => { fb.scrollIntoView({ behavior: 'smooth', block: 'center' }); }, 150); } const stepParameterization = document.getElementById('stepParameterization'); if(stepParameterization) { setTimeout(() => { stepParameterization.scrollIntoView({ behavior: 'smooth', block: 'start' }); }, 100); } } const correctCountEl = document.getElementById('correctCount'); if(correctCountEl) correctCountEl.textContent = scenarioCorrectCount; };
    window.nextCase = function() { scenarioCurrentIndex++; loadCase(scenarioCurrentIndex); const mainCard = document.getElementById('mainCard'); if(mainCard) mainCard.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    function showFinalScreen() { scenarioCurrentStep = 'final'; const pct = Math.round((scenarioCorrectCount / scenarios.length) * 100); const icon = pct >= 80 ? '🎓' : (pct >= 50 ? '📚' : '🤔'); const title = pct >= 80 ? 'ممتاز ! تحليل دقيق' : (pct >= 50 ? 'جيد ! واصل التعلم' : 'حاول مجدداً'); const stepPresentation = document.getElementById('stepPresentation'); const stepParameterization = document.getElementById('stepParameterization'); const stepResult = document.getElementById('stepResult'); if(stepPresentation) stepPresentation.classList.add('hidden'); if(stepParameterization) stepParameterization.classList.add('hidden'); if(stepResult) stepResult.classList.add('hidden'); const finalContent = document.getElementById('finalContent'); if(finalContent) { finalContent.innerHTML = '<span class="text-7xl mb-4 block">' + icon + '</span><h3 class="text-2xl font-black text-[#8B6914] mb-3">' + title + '</h3><p class="text-[#8B7355] mb-2">أصبت في <strong>' + scenarioCorrectCount + '</strong> من أصل <strong>' + scenarios.length + '</strong> حالات</p><div class="w-64 h-3 bg-[#D4AF37]/10 rounded-full mx-auto mb-4 overflow-hidden"><div class="h-full bg-gradient-to-r from-[#D4AF37] to-amber-500 rounded-full transition-all duration-1000" style="width:' + pct + '%"></div></div><p class="text-xs text-[#8B7355] mb-6">نسبة النجاح : <strong class="text-[#8B6914]">' + pct + '%</strong></p><button onclick="restartSimulation()" class="px-8 py-3 bg-gradient-to-r from-[#D4AF37] to-amber-500 rounded-2xl text-white font-bold text-lg shadow-xl hover:shadow-2xl transition-all transform hover:scale-105">إعادة المحاكاة</button>'; } const stepFinal = document.getElementById('stepFinal'); if(stepFinal) stepFinal.classList.remove('hidden'); if (pct >= 80) launchConfetti(); }
    window.restartSimulation = function() { scenarioCurrentIndex = 0; scenarioCorrectCount = 0; loadCase(0); const mainCard = document.getElementById('mainCard'); if(mainCard) mainCard.scrollIntoView({ behavior: 'smooth', block: 'start' }); };
    function launchConfetti() { const canvas = document.getElementById('confettiCanvas'); if(!canvas) return; const ctx = canvas.getContext('2d'); canvas.width = window.innerWidth; canvas.height = window.innerHeight; canvas.classList.remove('hidden'); const particles = []; const colors = ['#D4AF37','#10b981','#3b82f6','#8b5cf6','#ef4444','#f59e0b','#ec4899']; for (let i = 0; i < 100; i++) particles.push({ x: Math.random()*canvas.width, y: -20, w: Math.random()*8+4, h: Math.random()*6+3, color: colors[Math.floor(Math.random()*colors.length)], vx: (Math.random()-0.5)*5, vy: Math.random()*3+2, rot: Math.random()*360, rv: (Math.random()-0.5)*10 }); let frame = 0; function anim() { ctx.clearRect(0,0,canvas.width,canvas.height); particles.forEach(p => { p.x += p.vx; p.y += p.vy; p.rot += p.rv; p.vy += 0.06; ctx.save(); ctx.translate(p.x,p.y); ctx.rotate(p.rot*Math.PI/180); ctx.fillStyle = p.color; ctx.fillRect(-p.w/2,-p.h/2,p.w,p.h); ctx.restore(); }); frame++; if (frame < 90) requestAnimationFrame(anim); else canvas.classList.add('hidden'); } anim(); }

    // ==========================================
    // PAGE D'ACCUEIL - FONDU ENCHAINÉ DES ARRIERE-PLANS
    // ==========================================
    let homeBgLayers = [], homeBgIndex = 0, homeBgAutoplayTimer = null;
    const HOME_BG_AUTOPLAY_INTERVAL = 6000;
    function setHomeBgIndex(newIndex) {
        if (!homeBgLayers.length) return;
        homeBgLayers[homeBgIndex].classList.remove('active');
        homeBgIndex = (newIndex + homeBgLayers.length) % homeBgLayers.length;
        homeBgLayers[homeBgIndex].classList.add('active');
    }
    function initHomeBg() {
        homeBgLayers = Array.from(document.querySelectorAll('#homePageScreen .home-bg-layer'));
        startHomeBgAutoplay();
    }
    function homeBgNext() { setHomeBgIndex(homeBgIndex + 1); }
    function homeBgPrev() { setHomeBgIndex(homeBgIndex - 1); }
    function startHomeBgAutoplay() {
        stopHomeBgAutoplay();
        if (homeBgLayers.length < 2) return;
        homeBgAutoplayTimer = setInterval(homeBgNext, HOME_BG_AUTOPLAY_INTERVAL);
    }
    function stopHomeBgAutoplay() {
        if (homeBgAutoplayTimer) { clearInterval(homeBgAutoplayTimer); homeBgAutoplayTimer = null; }
    }

    function initHomeNavScroll() {
        const screen = document.getElementById('homePageScreen');
        const nav = screen ? screen.querySelector('.home-nav-bar') : null;
        if (!screen || !nav) return;
        let ticking = false;
        screen.addEventListener('scroll', () => {
            if (ticking) return;
            ticking = true;
            requestAnimationFrame(() => {
                nav.classList.toggle('is-scrolled', screen.scrollTop > 30);
                ticking = false;
            });
        }, { passive: true });
    }

    // ==========================================
    // FAQ
    // ==========================================
    function reattachFaqEvents() { document.querySelectorAll('.faq-question-trigger').forEach(t => { t.removeEventListener('click', handleFaq); t.addEventListener('click', handleFaq); }); }
    function handleFaq(e) { e.currentTarget.closest('.faq-item').classList.toggle('open'); }

    // ==========================================
    // INITIALISATION
    // ==========================================
    function initEventListeners() {
        function $(id, ev, fn) { const el = document.getElementById(id); if(el) el.addEventListener(ev, fn); }
        $('homeStartTrainingBtn', 'click', showPortal); $('homeLearnMoreBtn', 'click', showPortal);
        $('homeBgPrevBtn', 'click', () => { homeBgPrev(); startHomeBgAutoplay(); });
        $('homeBgNextBtn', 'click', () => { homeBgNext(); startHomeBgAutoplay(); });
        $('moduleEntranceBtn', 'click', showModuleEntrance); $('modulePrinciplesBtn', 'click', showDashboard2);
        $('scenariosBtn', 'click', showScenariosModule); $('backFromScenariosBtn', 'click', showDashboard2);
        $('backFromModuleBtn', 'click', showPortal); $('backToPortalFromDashboard1Btn', 'click', showPortal);
        $('backToPortalFromDashboard2Btn', 'click', showPortal);
        $('backFromRibaModuleBtn', 'click', () => { isInRibaDashboard = false; showDashboard2(); });
        $('backFromGhararModuleBtn', 'click', showDashboard2);
        $('carouselPrevBtn', 'click', () => { if(currentCarouselIndex > 0) { currentCarouselIndex--; updateCarousel(); } });
        $('carouselNextBtn', 'click', () => { if(currentCarouselIndex < totalCarouselSlides - 1) { currentCarouselIndex++; updateCarousel(); } });
        document.querySelectorAll('.carousel-dot').forEach(d => d.addEventListener('click', function() { currentCarouselIndex = parseInt(this.dataset.index); updateCarousel(); }));
        $('prevStepBtn', 'click', () => { if(currentStep > 1) { currentStep--; updateStepDisplay(); scrollToTop(); } });
        $('nextStepBtn', 'click', () => { if(currentStep < totalSteps && canProceedToNextStep()) { currentStep++; updateStepDisplay(); scrollToTop(); } });
        $('proNoCashCard', 'click', handleCashCardClick); $('proNoRibaCard', 'click', handleRibaCardClick);
        $('topicDifferenceBtn', 'click', () => showTopicDifference('module')); $('topicShariaBtn', 'click', () => showTopicSharia('module'));
        $('goToQuizBtn', 'click', openQuizUnit1);
        $('topicRibaBtn', 'click', showModuleRibaTraining); $('topicGhararBtn', 'click', showModuleGhararTraining);
        $('ribaPrevStepBtn', 'click', () => { if(ribaCurrentStep > 1) { ribaCurrentStep--; if(ribaCurrentStep === 4 || ribaCurrentStep === 5) { choiceMade = false; } updateRibaStepDisplay(); scrollToTop(); } });
        $('ribaNextStepBtn', 'click', () => { if(ribaCurrentStep < ribaTotalSteps) { if(ribaCurrentStep === 2 && !(ribaDefCardState >= 3 && ribaTypesCardState >= 3)) return; if(ribaCurrentStep === 5) return; ribaCurrentStep++; updateRibaStepDisplay(); scrollToTop(); } });
        $('brainstormRibaDefCard', 'click', function() { if (ribaDefCardState === 0) { document.getElementById('ribaDefTitle').classList.replace('card-title-hidden','card-title-visible'); setTimeout(() => document.getElementById('ribaDefSubtitle').classList.replace('card-subtitle-hidden','card-subtitle-visible'), 200); this.classList.add('card-revealed'); document.getElementById('ribaDefFooterText').innerHTML = 'انقر على الأيقونة <i class="fas fa-book"></i> أعلاه'; ribaDefCardState = 1; } });
        $('brainstormRibaTypesCard', 'click', function() { if (ribaTypesCardState === 0) { document.getElementById('ribaTypesTitle').classList.replace('card-title-hidden','card-title-visible'); setTimeout(() => document.getElementById('ribaTypesSubtitle').classList.replace('card-subtitle-hidden','card-subtitle-visible'), 200); this.classList.add('card-revealed'); document.getElementById('ribaTypesFooterText').innerHTML = 'انقر على الأيقونة <i class="fas fa-book"></i> أعلاه'; ribaTypesCardState = 1; } });
        $('bookIconRibaDef', 'click', (e) => { e.stopPropagation(); if(ribaDefModal) ribaDefModal.classList.remove('hidden'); if (ribaDefCardState === 1) { document.getElementById('brainstormRibaDefCard').classList.add('revealed'); document.getElementById('ribaDefFooterText').textContent = 'لقد تم الاكتشاف ✓'; ribaDefCardState = 3; checkRibaCardsCompletion(); } ribaDefExplored = true; document.getElementById('bookIconRibaDef').classList.add('explored'); document.getElementById('bookIconRibaDef').innerHTML = '<i class="fas fa-check-circle"></i>'; checkBothCardsExplored(); });
        $('bookIconRibaTypes', 'click', (e) => { e.stopPropagation(); if(ribaTypesModal) ribaTypesModal.classList.remove('hidden'); if (ribaTypesCardState === 1) { document.getElementById('brainstormRibaTypesCard').classList.add('revealed'); document.getElementById('ribaTypesFooterText').textContent = 'لقد تم الاكتشاف ✓'; ribaTypesCardState = 3; checkRibaCardsCompletion(); } ribaTypesExplored = true; document.getElementById('bookIconRibaTypes').classList.add('explored'); document.getElementById('bookIconRibaTypes').innerHTML = '<i class="fas fa-check-circle"></i>'; checkBothCardsExplored(); });
        $('ribaAyahLamp', 'click', () => { openShubhaModal(); hideAyahBadge(); });
        $('ribaNaseeahLamp', 'click', () => { hideBadge(); if(ribaNaseeahModal) ribaNaseeahModal.classList.remove('hidden'); ribaNaseeahLampVisited = true; document.getElementById('ribaNaseeahLamp').classList.add('visited'); });
        $('topicWarningBayAlInahBtn', 'click', showTopicBayAlInah); $('topicFaqBtn', 'click', showTopicFaq);
        $('topicRibaBeyouBtn', 'click', showTopicRibaBeyou); $('ribaQuizBtn', 'click', openQuizUnit2);
        $('backFromTransitionBtn', 'click', goBackToRibaStep4);
        $('transPrevStepBtn', 'click', () => { if(currentTransStep > 1) { currentTransStep--; updateTransStepDisplay(); scrollToTop(); } });
        $('transNextStepBtn', 'click', () => { if(currentTransStep < totalTransSteps) { currentTransStep++; updateTransStepDisplay(); scrollToTop(); } });
        $('goToDashboardFromTransitionBtn', 'click', goBackToRibaStep6);
        $('openIllaExplanationBtn', 'click', () => { if(illaExplanationModal) illaExplanationModal.classList.remove('hidden'); });
        $('openLoanModalBtn', 'click', () => { if(loanModal) loanModal.classList.remove('hidden'); });
        $('ghararPrevStepBtn', 'click', () => { if(ghararCurrentStep > 1) { ghararCurrentStep--; updateGhararStepDisplay(); scrollToTop(); } });
        $('ghararNextStepBtn', 'click', () => { if(ghararCurrentStep < ghararTotalSteps) { ghararCurrentStep++; updateGhararStepDisplay(); scrollToTop(); } });
        $('brainstormGhararDefCard', 'click', function() { if (ghararDefCardState === 0) { document.getElementById('ghararDefTitle').classList.replace('card-title-hidden','card-title-visible'); setTimeout(() => document.getElementById('ghararDefSubtitle').classList.replace('card-subtitle-hidden','card-subtitle-visible'), 200); this.classList.add('card-revealed'); document.getElementById('ghararDefFooterText').innerHTML = 'انقر على الأيقونة <i class="fas fa-book"></i> أعلاه'; ghararDefCardState = 1; } });
        $('brainstormGhararTypesCard', 'click', function() { if (ghararTypesCardState === 0) { document.getElementById('ghararTypesTitle').classList.replace('card-title-hidden','card-title-visible'); setTimeout(() => document.getElementById('ghararTypesSubtitle').classList.replace('card-subtitle-hidden','card-subtitle-visible'), 200); this.classList.add('card-revealed'); document.getElementById('ghararTypesFooterText').innerHTML = 'انقر على الأيقونة <i class="fas fa-book"></i> أعلاه'; ghararTypesCardState = 1; } });
        $('bookIconGhararDef', 'click', (e) => { e.stopPropagation(); if(ghararDefModal) ghararDefModal.classList.remove('hidden'); if (ghararDefCardState === 1) { document.getElementById('brainstormGhararDefCard').classList.add('revealed'); document.getElementById('ghararDefFooterText').textContent = 'لقد تم الاكتشاف ✓'; ghararDefCardState = 3; checkGhararCardsCompletion(); } document.getElementById('bookIconGhararDef').classList.add('explored'); document.getElementById('bookIconGhararDef').innerHTML = '<i class="fas fa-check-circle"></i>'; });
        $('bookIconGhararTypes', 'click', (e) => { e.stopPropagation(); if(ghararTypesModal) ghararTypesModal.classList.remove('hidden'); if (ghararTypesCardState === 1) { document.getElementById('brainstormGhararTypesCard').classList.add('revealed'); document.getElementById('ghararTypesFooterText').textContent = 'لقد تم الاكتشاف ✓'; ghararTypesCardState = 3; checkGhararCardsCompletion(); } document.getElementById('bookIconGhararTypes').classList.add('explored'); document.getElementById('bookIconGhararTypes').innerHTML = '<i class="fas fa-check-circle"></i>'; });
        $('ghararQuizBtn', 'click', openQuizGharar);
        $('intermediateWarningCard', 'click', () => { if(insuranceWarningModal) { insuranceWarningModal.classList.remove('hidden'); document.body.style.overflow = 'hidden'; } });
        $('intermediateFaqCard', 'click', () => { if(faqModal) { faqModal.classList.remove('hidden'); document.body.style.overflow = 'hidden'; } });
        $('simStartBtn', 'click', startSimulation); $('simNextBtn', 'click', showNextSimMessage);
        $('simResetBtn', 'click', resetSimulation); $('backFromBayAlInahBtn', 'click', goBackToRibaDashboard);
        $('inahPrevStepBtn', 'click', () => { if(currentInahStep > 1) { currentInahStep--; updateInahStepDisplay(); scrollToTop(); } });
        $('inahNextStepBtn', 'click', () => { if(currentInahStep < totalInahSteps) { currentInahStep++; updateInahStepDisplay(); scrollToTop(); } });
        $('backFromFaqBtn', 'click', goBackToRibaDashboard); $('closeFaqBtn', 'click', goBackToRibaDashboard);
        $('backFromRibaBeyouBtn', 'click', goBackToRibaDashboard);
        $('backFromDiffBtn', 'click', () => { if (returnContext === 'dashboard1') showDashboard1(); else if (returnContext === 'ribaDashboard') goBackToRibaDashboard(); else showModuleEntranceAtStep(4); });
        $('diffPrevStepBtn', 'click', () => { if(currentDiffStep > 1) { currentDiffStep--; updateDiffStepDisplay(); scrollToTop(); } });
        $('diffNextStepBtn', 'click', () => { if(currentDiffStep < totalDiffSteps) { currentDiffStep++; updateDiffStepDisplay(); scrollToTop(); } });
        $('goToDashboardFromDiffBtn', 'click', () => { if(topicDifferenceScreen) topicDifferenceScreen.classList.add('hidden'); if (returnContext === 'dashboard1') showDashboard1(); else if (returnContext === 'ribaDashboard') goBackToRibaDashboard(); else showModuleEntranceAtStep(4); currentDiffStep = 1; scrollToTop(); });
        $('backFromShariaBtn', 'click', () => { if (returnContext === 'dashboard1') showDashboard1(); else if (returnContext === 'ribaDashboard') goBackToRibaDashboard(); else showModuleEntranceAtStep(4); });
        $('shariaPrevStepBtn', 'click', () => { if(currentShariaStep > 1) { currentShariaStep--; updateShariaStepDisplay(); scrollToTop(); } });
        $('shariaNextStepBtn', 'click', () => { if(currentShariaStep < totalShariaSteps) { currentShariaStep++; updateShariaStepDisplay(); scrollToTop(); } });
        $('ribaBeyouPrevStepBtn', 'click', () => { if(currentRibaBeyouStep > 1) { currentRibaBeyouStep--; updateRibaBeyouStepDisplay(); scrollToTop(); } });
        $('ribaBeyouNextStepBtn', 'click', () => { if(currentRibaBeyouStep < totalRibaBeyouSteps) { currentRibaBeyouStep++; updateRibaBeyouStepDisplay(); scrollToTop(); } });
        const balanceSameBtn = document.getElementById('balanceSameBtn'); const balanceSameIcon = document.getElementById('balanceSameIcon'); const scenarioSameResult = document.getElementById('scenarioSameResult'); let sameVisible = false;
        const balanceDifferentBtn = document.getElementById('balanceDifferentBtn'); const balanceDifferentIcon = document.getElementById('balanceDifferentIcon'); const scenarioDifferentResult = document.getElementById('scenarioDifferentResult'); let differentVisible = false;
        if (balanceSameBtn) { balanceSameBtn.addEventListener('click', function() { if (sameVisible) { if(scenarioSameResult) scenarioSameResult.classList.add('hidden'); if(balanceSameIcon) balanceSameIcon.innerHTML = '<i class="fas fa-scale-balanced text-3xl text-red-500"></i>'; sameVisible = false; } else { if(scenarioSameResult) scenarioSameResult.classList.remove('hidden'); if(balanceSameIcon) balanceSameIcon.innerHTML = '<i class="fas fa-scale-balanced text-3xl text-red-500"></i>'; if(balanceSameIcon) { balanceSameIcon.classList.add('animate-bounce'); setTimeout(() => balanceSameIcon.classList.remove('animate-bounce'), 1000); } sameVisible = true; } }); }
        if (balanceDifferentBtn) { balanceDifferentBtn.addEventListener('click', function() { if (differentVisible) { if(scenarioDifferentResult) scenarioDifferentResult.classList.add('hidden'); if(balanceDifferentIcon) balanceDifferentIcon.innerHTML = '<i class="fas fa-scale-balanced text-3xl text-green-500"></i>'; differentVisible = false; } else { if(scenarioDifferentResult) scenarioDifferentResult.classList.remove('hidden'); if(balanceDifferentIcon) balanceDifferentIcon.innerHTML = '<i class="fas fa-scale-unbalanced-flip text-3xl text-green-500"></i>'; if(balanceDifferentIcon) { balanceDifferentIcon.classList.add('animate-bounce'); setTimeout(() => balanceDifferentIcon.classList.remove('animate-bounce'), 1000); } differentVisible = true; } }); }
        $('closeRibaDefModalBtn', 'click', () => { if(ribaDefModal) ribaDefModal.classList.add('hidden'); });
        $('closeRibaTypesModalBtn', 'click', () => { if(ribaTypesModal) ribaTypesModal.classList.add('hidden'); });
        $('closeRibaNaseeahModalBtn', 'click', () => { if(ribaNaseeahModal) ribaNaseeahModal.classList.add('hidden'); });
        $('closeGhararDefModalBtn', 'click', () => { if(ghararDefModal) ghararDefModal.classList.add('hidden'); });
        $('closeGhararTypesModalBtn', 'click', () => { if(ghararTypesModal) ghararTypesModal.classList.add('hidden'); });
        $('closeGhararMeaningModalBtn', 'click', () => { if(ghararMeaningModal) { ghararMeaningModal.classList.add('hidden'); document.body.style.overflow = ''; } });
        $('closeInsuranceWarningModalBtn', 'click', () => { if(insuranceWarningModal) { insuranceWarningModal.classList.add('hidden'); document.body.style.overflow = ''; } });
        $('closeInsuranceWarningBtn', 'click', () => { if(insuranceWarningModal) { insuranceWarningModal.classList.add('hidden'); document.body.style.overflow = ''; } });
        $('closeFaqModalBtn', 'click', () => { if(faqModal) { faqModal.classList.add('hidden'); document.body.style.overflow = ''; } });
        $('closeIllaExplanationBtn', 'click', () => { if(illaExplanationModal) illaExplanationModal.classList.add('hidden'); });
        $('closeLoanModalBtn', 'click', () => { if(loanModal) loanModal.classList.add('hidden'); });
        $('closeExchangeModalBtn', 'click', () => { if(exchangeModal) exchangeModal.classList.add('hidden'); });
        $('closeLightboxBtn', 'click', () => { if(lightboxOverlay) lightboxOverlay.classList.add('hidden'); });
        $('lampExplanationBtn', 'click', () => { if(lightboxOverlay) lightboxOverlay.classList.remove('hidden'); });
        document.querySelectorAll('.modal-overlay').forEach(o => { o.addEventListener('click', (e) => { const isQuizModal = o.id === 'quizModalUnit1' || o.id === 'quizModalUnit2' || o.id === 'quizModalGharar'; if (e.target === o && !isQuizModal) { o.classList.add('hidden'); document.body.style.overflow = ''; } }); });
        document.querySelectorAll('.intermediate-modal-overlay').forEach(o => { o.addEventListener('click', (e) => { if(e.target === o) { o.classList.add('hidden'); document.body.style.overflow = ''; } }); });
        $('startQuizUnit1Btn', 'click', startQuizUnit1); $('submitQuizUnit1Btn', 'click', submitQuizUnit1);
        $('retryQuizUnit1Btn', 'click', function() { if (typeof this.onclick === 'function') this.onclick(); }); 
        $('closeQuizResultUnit1Btn', 'click', closeQuizUnit1); $('closeQuizModalUnit1Btn', 'click', closeQuizUnit1);
        $('prevQuestionUnit1Btn', 'click', () => { if(currentQuizUnit1 > 0) { currentQuizUnit1--; renderQuizUnit1(); } });
        $('nextQuestionUnit1Btn', 'click', () => { if(currentQuizUnit1 < quizQuestionsUnit1.length - 1) { currentQuizUnit1++; renderQuizUnit1(); } });
        $('startQuizUnit2Btn', 'click', startQuizUnit2); $('submitQuizUnit2Btn', 'click', submitQuizUnit2);
        $('retryQuizUnit2Btn', 'click', function() { if (typeof this.onclick === 'function') this.onclick(); });
        $('closeQuizResultUnit2Btn', 'click', closeQuizUnit2); $('closeQuizModalUnit2Btn', 'click', closeQuizUnit2);
        $('prevQuestionUnit2Btn', 'click', () => { if(currentQuizUnit2 > 0) { currentQuizUnit2--; renderQuizUnit2(); } });
        $('nextQuestionUnit2Btn', 'click', () => { if(currentQuizUnit2 < quizQuestionsUnit2.length - 1) { currentQuizUnit2++; renderQuizUnit2(); } });
        $('startQuizGhararBtn', 'click', startQuizGharar); $('submitQuizGhararBtn', 'click', submitQuizGharar);
        $('retryQuizGhararBtn', 'click', function() { if (typeof this.onclick === 'function') this.onclick(); });
        $('closeQuizResultGhararBtn', 'click', closeQuizGharar); $('closeQuizModalGhararBtn', 'click', closeQuizGharar);
        $('prevQuestionGhararBtn', 'click', () => { if(currentQuizGharar > 0) { currentQuizGharar--; renderQuizGharar(); } });
        $('nextQuestionGhararBtn', 'click', () => { if(currentQuizGharar < quizQuestionsGharar.length - 1) { currentQuizGharar++; renderQuizGharar(); } });
        document.addEventListener('keydown', function(e) { if (e.key === 'Escape') { if (quizModalUnit1 && !quizModalUnit1.classList.contains('hidden')) closeQuizUnit1(); if (quizModalUnit2 && !quizModalUnit2.classList.contains('hidden')) closeQuizUnit2(); if (quizModalGharar && !quizModalGharar.classList.contains('hidden')) closeQuizGharar(); document.querySelectorAll('.modal-overlay, .intermediate-modal-overlay').forEach(o => { if(!o.classList.contains('hidden')) { o.classList.add('hidden'); document.body.style.overflow = ''; } }); if (lightboxOverlay && !lightboxOverlay.classList.contains('hidden')) { lightboxOverlay.classList.add('hidden'); document.body.style.overflow = ''; } } });
    }

    // ==========================================
    // INITIALISATION FINALE
    // ==========================================
    cacheDomReferences();
    initEventListeners();
    initHomeBg();
    initHomeNavScroll();
    reattachFaqEvents();
    reattachEvidenceTabs();
    reattachTransitionChoice();
    updateCarousel();
    updateStepDisplay();
    updateRibaStepDisplay();
    updateGhararStepDisplay();
    resetSimulation();

})();
