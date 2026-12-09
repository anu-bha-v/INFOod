import { SupportedLanguage } from '../types/models';

export const LANGUAGE_LIST: Array<{ code: SupportedLanguage; nativeName: string; englishName: string }> = [
  { code: 'en', nativeName: 'English', englishName: 'English' },
  { code: 'hi', nativeName: 'हिन्दी', englishName: 'Hindi' },
  { code: 'mr', nativeName: 'मराठी', englishName: 'Marathi' },
  { code: 'gu', nativeName: 'ગુજરાતી', englishName: 'Gujarati' },
  { code: 'bn', nativeName: 'বাংলা', englishName: 'Bengali' },
  { code: 'ta', nativeName: 'தமிழ்', englishName: 'Tamil' },
  { code: 'te', nativeName: 'తెలుగు', englishName: 'Telugu' },
  { code: 'kn', nativeName: 'ಕನ್ನಡ', englishName: 'Kannada' },
  { code: 'ml', nativeName: 'മലയാളം', englishName: 'Malayalam' },
  { code: 'pa', nativeName: 'ਪੰਜਾਬੀ', englishName: 'Punjabi' },
  { code: 'or', nativeName: 'ଓଡ଼ିଆ', englishName: 'Odia' },
  { code: 'ur', nativeName: 'اردو', englishName: 'Urdu' },
];

export interface TranslationDict {
  tagline: string;
  chooseLanguage: string;
  createAccount: string;
  logIn: string;
  emailPlaceholder: string;
  passwordPlaceholder: string;
  namePlaceholder: string;
  continueBtn: string;
  enterOtpTitle: string;
  resendOtp: string;
  createPasswordTitle: string;
  createAccountBtn: string;
  forgotPassword: string;
  resetPasswordBtn: string;
  navHome: string;
  navScanner: string;
  navHistory: string;
  navProfile: string;
  settingsTitle: string;
  helpTitle: string;
  phonePlaceholder: string;
  agePlaceholder: string;
  allergiesPlaceholder: string;
  saveChanges: string;
  savedNotice: string;
  changePassword: string;
  currentPasswordPlaceholder: string;
  newPasswordPlaceholder: string;
  voiceSpeedLabel: string;
  speedSlow: string;
  speedNormal: string;
  modeNormal: string;
  modeHealth: string;
  hello: string;
  scanFoodCardTitle: string;
  scanFoodCardSub: string;
  recentlyScanned: string;
  noScansYet: string;
  scanHint: string;
  flash: string;
  typeFoodName: string;
  readIngredientsPhoto: string;
  listen: string;
  stopListening: string;
  beCarefulTitle: string;
  eatInsteadTitle: string;
  grainsTitle: string;
  ingredientsTitle: string;
  advantages: string;
  disadvantages: string;
  nutritionPer100g: string;
  sugar: string;
  salt: string;
  fat: string;
  low: string;
  medium: string;
  high: string;
  tabSource: string;
  tabProcess: string;
  tabGoodBad: string;
  takeFrontPhoto: string;
  healthTitle: string;
  healthCareMessage: string;
  eatThis: string;
  avoidThis: string;
  disclaimer: string;
  profileTitle: string;
  languageLabel: string;
  healthConditionsLabel: string;
  logout: string;
  deleteAccount: string;
  tutorialSkip: string;
  tutorialNext: string;
  tutorialDone: string;
  tut1Title: string;
  tut1Body: string;
  tut2Title: string;
  tut2Body: string;
  tut3Title: string;
  tut3Body: string;
  goodVerdict: string;
  okayVerdict: string;
  avoidVerdict: string;
  vegLabel: string;
  nonVegLabel: string;
}

const EN: TranslationDict = {
  tagline: 'Know what is inside every food & dish.',
  chooseLanguage: 'Choose your language',
  createAccount: 'Create account',
  logIn: 'Log in',
  emailPlaceholder: 'Your email',
  passwordPlaceholder: 'Password (8+ characters)',
  namePlaceholder: 'Your name',
  continueBtn: 'Continue',
  enterOtpTitle: 'Enter 6-digit code',
  resendOtp: 'Resend code',
  createPasswordTitle: 'Set your name & password',
  createAccountBtn: 'Create account',
  forgotPassword: 'Forgot password?',
  resetPasswordBtn: 'Set new password',
  navHome: 'Home',
  navScanner: 'Scanner',
  navHistory: 'Scan History',
  navProfile: 'Profile',
  settingsTitle: 'Settings',
  helpTitle: 'Help & Privacy',
  phonePlaceholder: 'Phone number (optional)',
  agePlaceholder: 'Age (optional)',
  allergiesPlaceholder: 'Allergies e.g. Peanuts, Milk (optional)',
  saveChanges: 'Save',
  savedNotice: 'Saved!',
  changePassword: 'Change password',
  currentPasswordPlaceholder: 'Current password',
  newPasswordPlaceholder: 'New password (8+ characters)',
  voiceSpeedLabel: 'Listen voice speed',
  speedSlow: 'Slow',
  speedNormal: 'Normal',
  modeNormal: 'Normal',
  modeHealth: 'Health',
  hello: 'Hello',
  scanFoodCardTitle: 'Scan or enter a food',
  scanFoodCardSub: 'Scan barcode or search any food or dish',
  recentlyScanned: 'Recently scanned',
  noScansYet: 'No foods checked yet. Tap Scanner below!',
  scanHint: 'Point camera at barcode or type any food / dish',
  flash: 'Flash',
  typeFoodName: 'Enter food or dish',
  readIngredientsPhoto: 'Photo of ingredients',
  listen: 'Listen',
  stopListening: 'Stop',
  beCarefulTitle: 'Be careful about',
  eatInsteadTitle: 'What you can eat instead',
  grainsTitle: 'Grains & cereals used',
  ingredientsTitle: 'What is inside',
  advantages: 'Good points',
  disadvantages: 'Be careful',
  nutritionPer100g: 'Per 100g serving',
  sugar: 'Sugar',
  salt: 'Salt',
  fat: 'Oil / Fat',
  low: 'Low',
  medium: 'Medium',
  high: 'High',
  tabSource: 'Where it comes from',
  tabProcess: 'How it is made',
  tabGoodBad: 'Good & bad',
  takeFrontPhoto: 'Take photo of food',
  healthTitle: 'What do you feel today?',
  healthCareMessage: 'We can suggest best and healthy food to consume in this condition because we care for you ❤️',
  eatThis: 'Eat this',
  avoidThis: 'Avoid this',
  disclaimer: 'General information, not medical advice. See a doctor if you are very unwell.',
  profileTitle: 'Profile',
  languageLabel: 'Language',
  healthConditionsLabel: 'Health mode conditions',
  logout: 'Log out',
  deleteAccount: 'Delete account',
  tutorialSkip: 'Skip',
  tutorialNext: 'Next',
  tutorialDone: 'Start',
  tut1Title: 'Tap Scanner anytime',
  tut1Body: 'Check any store food or home dish in one tap.',
  tut2Title: 'Scan or enter any dish',
  tut2Body: 'Point at a barcode or type Samosa, Biscuits, Maggi, or Biryani.',
  tut3Title: 'See swaps & listen',
  tut3Body: 'Green is good, yellow is careful, red means avoid—plus healthier swaps!',
  goodVerdict: 'Good simple food to eat',
  okayVerdict: 'Okay only once in a while',
  avoidVerdict: 'Not good to eat daily',
  vegLabel: 'Veg',
  nonVegLabel: 'Non-Veg',
};

const HI: TranslationDict = {
  tagline: 'जानें हर खाने और डिश के अंदर क्या है।',
  chooseLanguage: 'अपनी भाषा चुनें',
  createAccount: 'नया खाता बनाएँ',
  logIn: 'लॉग इन करें',
  emailPlaceholder: 'आपका ईमेल',
  passwordPlaceholder: 'पासवर्ड (कम से कम 8 अक्षर)',
  namePlaceholder: 'आपका नाम',
  continueBtn: 'आगे बढ़ें',
  enterOtpTitle: '6 अंकों का कोड डालें',
  resendOtp: 'कोड फिर भेजें',
  createPasswordTitle: 'अपना नाम और पासवर्ड बनाएँ',
  createAccountBtn: 'खाता बनाएँ',
  forgotPassword: 'पासवर्ड भूल गए?',
  resetPasswordBtn: 'नया पासवर्ड सेट करें',
  navHome: 'होम',
  navScanner: 'स्कैनर',
  navHistory: 'स्कैन इतिहास',
  navProfile: 'प्रोफ़ाइल',
  settingsTitle: 'सेटिंग्स',
  helpTitle: 'मदद और गोपनीयता',
  phonePlaceholder: 'फ़ोन नंबर (वैकल्पिक)',
  agePlaceholder: 'उम्र (वैकल्पिक)',
  allergiesPlaceholder: 'एलर्जी जैसे मूंगफली, दूध (वैकल्पिक)',
  saveChanges: 'सहेजें',
  savedNotice: 'सहेजा गया!',
  changePassword: 'पासवर्ड बदलें',
  currentPasswordPlaceholder: 'मौजूदा पासवर्ड',
  newPasswordPlaceholder: 'नया पासवर्ड (8+ अक्षर)',
  voiceSpeedLabel: 'सुनने की आवाज़ गति',
  speedSlow: 'धीमा',
  speedNormal: 'सामान्य',
  modeNormal: 'सामान्य',
  modeHealth: 'सेहत',
  hello: 'नमस्ते',
  scanFoodCardTitle: 'खाना या डिश स्कैन करें',
  scanFoodCardSub: 'बारकोड स्कैन करें या किसी भी डिश का नाम लिखें',
  recentlyScanned: 'हाल ही में देखे गए',
  noScansYet: 'अभी कोई खाना स्कैन नहीं किया। नीचे स्कैनर दबाएँ!',
  scanHint: 'बारकोड पर कैमरा रखें या कोई भी खाना / डिश लिखें',
  flash: 'फ्लैश',
  typeFoodName: 'खाना या डिश लिखें',
  readIngredientsPhoto: 'सामग्री की फ़ोटो लें',
  listen: 'सुनें',
  stopListening: 'रोकें',
  beCarefulTitle: 'सावधान रहें',
  eatInsteadTitle: 'इसके बदले आप क्या खा सकते हैं',
  grainsTitle: 'इस्तेमाल किए गए अनाज',
  ingredientsTitle: 'इसमें क्या-क्या है',
  advantages: 'अच्छी बातें',
  disadvantages: 'सावधानी',
  nutritionPer100g: 'प्रति 100 ग्राम में',
  sugar: 'चीनी',
  salt: 'नमक',
  fat: 'तेल / फैट',
  low: 'कम',
  medium: 'मध्यम',
  high: 'ज़्यादा',
  tabSource: 'कहाँ से आता है',
  tabProcess: 'कैसे बनता है',
  tabGoodBad: 'अच्छा और बुरा',
  takeFrontPhoto: 'खाने की फ़ोटो लें',
  healthTitle: 'आज आपको क्या तकलीफ़ है?',
  healthCareMessage: 'हम इस स्थिति में आपके लिए सबसे अच्छा और सेहतमंद खाना बता सकते हैं क्योंकि हमें आपकी परवाह है ❤️',
  eatThis: 'यह खाएँ',
  avoidThis: 'इससे बचें',
  disclaimer: 'यह केवल सामान्य जानकारी है, डॉक्टर की सलाह नहीं। ज़्यादा तबीयत खराब हो तो डॉक्टर को दिखाएँ।',
  profileTitle: 'प्रोफ़ाइल',
  languageLabel: 'भाषा',
  healthConditionsLabel: 'सेहत की स्थितियाँ',
  logout: 'लॉग आउट',
  deleteAccount: 'खाता हटाएँ',
  tutorialSkip: 'छोड़ें',
  tutorialNext: 'आगे',
  tutorialDone: 'शुरू करें',
  tut1Title: 'कभी भी स्कैनर दबाएँ',
  tut1Body: 'किसी भी बाज़ार के खाने या घर की डिश को तुरंत जाँचें।',
  tut2Title: 'स्कैन करें या डिश लिखें',
  tut2Body: 'बारकोड दिखाएँ या समोसा, बिस्कुट, मैगी या बिरयानी लिखें।',
  tut3Title: 'बेहतर विकल्प देखें और सुनें',
  tut3Body: 'हरा अच्छा है, पीला ठीक, लाल से बचें — और सेहतमंद विकल्प भी जानें!',
  goodVerdict: 'रोज़ खाने के लिए अच्छा है',
  okayVerdict: 'कभी-कभार ठीक है',
  avoidVerdict: 'रोज़ खाना अच्छा नहीं है',
  vegLabel: 'शाकाहारी',
  nonVegLabel: 'मांसाहारी',
};

const TA: TranslationDict = {
  tagline: 'ஒவ்வொரு உணவிலும் என்ன உள்ளது என்பதை அறியுங்கள்.',
  chooseLanguage: 'உங்கள் மொழியைத் தேர்ந்தெடுக்கவும்',
  createAccount: 'புதிய கணக்கு',
  logIn: 'உள்நுழைக',
  emailPlaceholder: 'உங்கள் மின்னஞ்சல்',
  passwordPlaceholder: 'கடவுச்சொல் (8+ எழுத்துக்கள்)',
  namePlaceholder: 'உங்கள் பெயர்',
  continueBtn: 'தொடரவும்',
  enterOtpTitle: '6 இலக்க குறியீட்டை உள்ளிடவும்',
  resendOtp: 'மீண்டும் அனுப்பு',
  createPasswordTitle: 'பெயர் மற்றும் கடவுச்சொல் அமைக்கவும்',
  createAccountBtn: 'கணக்கை உருவாக்கு',
  forgotPassword: 'கடவுச்சொல் மறந்ததா?',
  resetPasswordBtn: 'புதிய கடவுச்சொல் அமை',
  navHome: 'முகப்பு',
  navScanner: 'ஸ்கேனர்',
  navHistory: 'ஸ்கேன் வரலாறு',
  navProfile: 'சுயவிவரம்',
  settingsTitle: 'அமைப்புகள்',
  helpTitle: 'உதவி & தனியுரிமை',
  phonePlaceholder: 'தொலைபேசி எண் (விருப்பம்)',
  agePlaceholder: 'வயது (விருப்பம்)',
  allergiesPlaceholder: 'ஒவ்வாமை எ.கா. வேர்க்கடலை, பால்',
  saveChanges: 'சேமி',
  savedNotice: 'சேமிக்கப்பட்டது!',
  changePassword: 'கடவுச்சொல் மாற்று',
  currentPasswordPlaceholder: 'தற்போதைய கடவுச்சொல்',
  newPasswordPlaceholder: 'புதிய கடவுச்சொல் (8+ எழுத்து)',
  voiceSpeedLabel: 'குரல் வேகம்',
  speedSlow: 'மெதுவாக',
  speedNormal: 'சாதாரணம்',
  modeNormal: 'சாதாரணம்',
  modeHealth: 'நலம்',
  hello: 'வணக்கம்',
  scanFoodCardTitle: 'உணவை ஸ்கேன் செய் / தேடு',
  scanFoodCardSub: 'பார்கோடு காட்டவும் அல்லது உணவுப் பெயரை எழுதவும்',
  recentlyScanned: 'சமீபத்தில் பார்த்தவை',
  noScansYet: 'இன்னும் உணவு எதுவும் பார்க்கவில்லை. கீழே ஸ்கேனரைத் தட்டவும்!',
  scanHint: 'பார்கோடில் கேமராவை காட்டவும் அல்லது உணவுப் பெயரை எழுதவும்',
  flash: 'ஃப்ளாஷ்',
  typeFoodName: 'உணவுப் பெயர் எழுது',
  readIngredientsPhoto: 'பொருட்கள் பட்டியல் படம் எடு',
  listen: 'கேள்',
  stopListening: 'நிறுத்து',
  beCarefulTitle: 'கவனமாக இருக்கவும்',
  eatInsteadTitle: 'இதற்கு பதிலாக என்ன சாப்பிடலாம்',
  grainsTitle: 'பயன்படுத்திய தானியங்கள்',
  ingredientsTitle: 'உள்ளே என்ன உள்ளது',
  advantages: 'நன்மைகள்',
  disadvantages: 'கவனிக்க வேண்டியவை',
  nutritionPer100g: '100 கிராம் உணவில்',
  sugar: 'சர்க்கரை',
  salt: 'உப்பு',
  fat: 'எண்ணெய் / கொழுப்பு',
  low: 'குறைவு',
  medium: 'நடுத்தரம்',
  high: 'அதிகம்',
  tabSource: 'எங்கிருந்து வருகிறது',
  tabProcess: 'எப்படி தயாராகிறது',
  tabGoodBad: 'நல்லது & கெட்டது',
  takeFrontPhoto: 'உணவின் படம் எடு',
  healthTitle: 'இன்று உங்களுக்கு என்ன தொந்தரவு?',
  healthCareMessage: 'உங்கள் நலனில் நாங்கள் அக்கறை கொள்வதால், இந்த நிலையில் சிறந்த மற்றும் ஆரோக்கியமான உணவைப் பரிந்துரைக்கிறோம் ❤️',
  eatThis: 'இதை சாப்பிடலாம்',
  avoidThis: 'இதை தவிர்க்கவும்',
  disclaimer: 'இது பொதுவான தகவல் மட்டுமே, மருத்துவ ஆலோசனை அல்ல. உடல்நிலை சரியில்லாமல் இருந்தால் மருத்துவரை அணுகவும்.',
  profileTitle: 'சுயவிவரம்',
  languageLabel: 'மொழி',
  healthConditionsLabel: 'நல நிலைகள்',
  logout: 'வெளியேறு',
  deleteAccount: 'கணக்கை நீக்கு',
  tutorialSkip: 'தவிர்',
  tutorialNext: 'அடுத்து',
  tutorialDone: 'தொடங்கு',
  tut1Title: 'ஸ்கேனரைத் தட்டவும்',
  tut1Body: 'எந்த உணவையும் ஒரு தட்டில் சரிபார்க்கவும்.',
  tut2Title: 'ஸ்கேன் செய் அல்லது தேடு',
  tut2Body: 'சமோசா, பிஸ்கட், மேகி, பிரியாணி என எதையும் உள்ளிடலாம்.',
  tut3Title: 'மாற்று உணவுகளை பார் & கேள்',
  tut3Body: 'பச்சை நல்லது, மஞ்சள் பரவாயில்லை, சிவப்பு தவிர்க்கவும்.',
  goodVerdict: 'நல்ல எளிய உணவு',
  okayVerdict: 'எப்போதாவது மட்டும் சாப்பிடலாம்',
  avoidVerdict: 'தினமும் சாப்பிடுவது நல்லதல்ல',
  vegLabel: 'சைவம்',
  nonVegLabel: 'அசைவம்',
};

const PARTIAL_TRANSLATIONS: Partial<Record<SupportedLanguage, Partial<TranslationDict>>> = {
  mr: {
    tagline: 'प्रत्येक खाण्यात काय आहे ते जाणून घ्या.',
    navHome: 'होम',
    navScanner: 'स्कॅनर',
    navProfile: 'प्रोफाइल',
    modeNormal: 'सामान्य',
    modeHealth: 'आरोग्य',
    hello: 'नमस्कार',
    scanFoodCardTitle: 'खाणे स्कॅन किंवा शोधा',
    eatInsteadTitle: 'याऐवजी तुम्ही काय खाऊ शकता',
    listen: 'ऐका',
    eatThis: 'हे खा',
    avoidThis: 'हे टाळा',
  },
  gu: {
    tagline: 'દરેક ખોરાકમાં શું છે તે જાણો.',
    navHome: 'હોમ',
    navScanner: 'સ્કેનર',
    navProfile: 'પ્રોફાઇલ',
    modeNormal: 'સામાન્ય',
    modeHealth: 'આરોગ્ય',
    hello: 'નમસ્તે',
    scanFoodCardTitle: 'ખોરાક સ્કેન અથવા શોધો',
    eatInsteadTitle: 'આના બદલે તમે શું ખાઈ શકો',
    listen: 'સાંભળો',
    eatThis: 'આ ખાઓ',
    avoidThis: 'આ ટાળો',
  },
  bn: {
    tagline: 'প্রতিটি খাবারে কী আছে জানুন।',
    navHome: 'হোম',
    navScanner: 'স্ক্যানার',
    navProfile: 'প্রোফাইল',
    modeNormal: 'সাধারণ',
    modeHealth: 'স্বাস্থ্য',
    hello: 'নমস্কার',
    scanFoodCardTitle: 'খাবার স্ক্যান বা খুঁজুন',
    eatInsteadTitle: 'এর বদলে কী খেতে পারেন',
    listen: 'শুনুন',
    eatThis: 'এটি খান',
    avoidThis: 'এটি এড়িয়ে চলুন',
  },
  te: {
    tagline: 'ప్రతి ఆహారంలో ఏముందో తెలుసుకోండి.',
    navHome: 'హోమ్',
    navScanner: 'స్కానర్',
    navProfile: 'ప్రొఫైల్',
    modeNormal: 'సాధారణ',
    modeHealth: 'ఆరోగ్యం',
    hello: 'నమస్కారం',
    scanFoodCardTitle: 'ఆహారం స్కాన్ లేదా వెతకండి',
    eatInsteadTitle: 'దీనికి బదులుగా ఏమి తినవచ్చు',
    listen: 'వినండి',
    eatThis: 'ఇది తినండి',
    avoidThis: 'దీన్ని మానండి',
  },
  kn: {
    tagline: 'ಪ್ರತಿ ಆಹಾರದಲ್ಲಿ ಏನಿದೆ ಎಂದು ತಿಳಿಯಿರಿ.',
    navHome: 'ಮುಖಪುಟ',
    navScanner: 'ಸ್ಕ್ಯಾನರ್',
    navProfile: 'ಪ್ರೊಫೈಲ್',
    modeNormal: 'ಸಾಮಾನ್ಯ',
    modeHealth: 'ಆರೋಗ್ಯ',
    hello: 'ನಮಸ್ಕಾರ',
    scanFoodCardTitle: 'ಆಹಾರ ಸ್ಕ್ಯಾನ್ ಅಥವಾ ಹುಡುಕಿ',
    eatInsteadTitle: 'ಇದರ ಬದಲು ನೀವು ಏನು ತಿನ್ನಬಹುದು',
    listen: 'ಕೇಳಿ',
    eatThis: 'ಇದನ್ನು ತಿನ್ನಿ',
    avoidThis: 'ಇದನ್ನು ತಪ್ಪಿಸಿ',
  },
  ml: {
    tagline: 'ഓരോ ഭക്ഷണത്തിലും എന്താണെന്ന് അറിയുക.',
    navHome: 'ഹോം',
    navScanner: 'സ്കാനർ',
    navProfile: 'പ്രൊഫൈൽ',
    modeNormal: 'സാധാരണം',
    modeHealth: 'ആരോഗ്യം',
    hello: 'നമസ്കാരം',
    scanFoodCardTitle: 'ഭക്ഷണം സ്കാൻ ചെയ്യുക',
    eatInsteadTitle: 'ഇതിന് പകരം എന്ത് കഴിക്കാം',
    listen: 'കേൾക്കുക',
    eatThis: 'ഇത് കഴിക്കുക',
    avoidThis: 'ഇത് ഒഴിവാക്കുക',
  },
  pa: {
    tagline: 'ਜਾਣੋ ਹਰ ਖਾਣੇ ਦੇ ਅੰਦਰ ਕੀ ਹੈ।',
    navHome: 'ਹੋਮ',
    navScanner: 'ਸਕੈਨਰ',
    navProfile: 'ਪ੍ਰੋਫਾਈਲ',
    modeNormal: 'ਆਮ',
    modeHealth: 'ਸਿਹਤ',
    hello: 'ਸਤ ਸ੍ਰੀ ਅਕਾਲ',
    scanFoodCardTitle: 'ਖਾਣਾ ਸਕੈਨ ਜਾਂ ਲੱਭੋ',
    eatInsteadTitle: 'ਇਸ ਦੀ ਬਜਾਏ ਤੁਸੀਂ ਕੀ ਖਾ ਸਕਦੇ ਹੋ',
    listen: 'ਸੁਣੋ',
    eatThis: 'ਇਹ ਖਾਓ',
    avoidThis: 'ਇਸ ਤੋਂ ਬਚੋ',
  },
  or: {
    tagline: 'ପ୍ରତି ଖାଦ୍ୟରେ କଣ ଅଛି ଜାଣନ୍ତୁ।',
    navHome: 'ହୋମ୍',
    navScanner: 'ସ୍କାନର୍',
    navProfile: 'ପ୍ରୋଫାଇଲ୍',
    modeNormal: 'ସାଧାରଣ',
    modeHealth: 'ସ୍ୱାସ୍ଥ୍ୟ',
    hello: 'ନମସ୍କାର',
    scanFoodCardTitle: 'ଖାଦ୍ୟ ସ୍କାନ୍ ବା ଖୋଜନ୍ତୁ',
    eatInsteadTitle: 'ଏହା ବଦଳରେ କଣ ଖାଇପାରିବେ',
    listen: 'ଶୁଣନ୍ତୁ',
    eatThis: 'ଏହା ଖାଆନ୍ତୁ',
    avoidThis: 'ଏହାକୁ ଏଡାନ୍ତୁ',
  },
  ur: {
    tagline: 'جانیں ہر کھانے کے اندر کیا ہے۔',
    navHome: 'ہوم',
    navScanner: 'اسکینر',
    navProfile: 'پروفائل',
    modeNormal: 'عام',
    modeHealth: 'صحت',
    hello: 'سلام',
    scanFoodCardTitle: 'کھانا اسکین یا تلاش کریں',
    eatInsteadTitle: 'اس کے بدلے آپ کیا کھا سکتے ہیں',
    listen: 'سنیں',
    eatThis: 'یہ کھائیں',
    avoidThis: 'اس سے بچیں',
  },
};

export function getT(lang: SupportedLanguage): TranslationDict {
  if (lang === 'en') return EN;
  if (lang === 'hi') return HI;
  if (lang === 'ta') return TA;
  return { ...EN, ...(PARTIAL_TRANSLATIONS[lang] ?? {}) };
}
