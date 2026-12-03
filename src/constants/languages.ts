const LANGUAGES = [
    { title: "Deutsch", isApproved: true, code: "de", flag: "germany" },
    { title: "English", isApproved: true, code: "en", flag: "united-kingdom" },
    { title: "Italian", isApproved: true, code: "it", flag: "italy" },
    { title: "French", isApproved: true, code: "fr", flag: "france" },
    { title: "Greek", isApproved: true, code: "el", flag: "greece" },
    { title: "Polish", isApproved: true, code: "pl", flag: "poland" },
    { title: "Romanian", isApproved: true, code: "ro", flag: "romania" },
    { title: "Russian", isApproved: true, code: "ru", flag: "russia" },
    { title: "Croatian", isApproved: true, code: "hr", flag: "croatia" },
    { title: "Portuguese", isApproved: true, code: "pt", flag: "portugal" },
    { title: "Spanish", isApproved: true, code: "es", flag: "spain" },
    { title: "Turkish", isApproved: true, code: "tr", flag: "turkey" },
    { title: "Arabic", isApproved: true, code: "ar", flag: "saudi-arabia" },
    { title: "Urdu", isApproved: false, code: "ur", flag: "pakistan" },
    { title: "Punjabi", isApproved: false, code: "pa", flag: "india" },
    { title: "Persian", isApproved: false, code: "fa", flag: "iran" },
    { title: "Pashto", isApproved: false, code: "ps", flag: "afghanistan" },
    { title: "Chinese", isApproved: false, code: "zh", flag: "china" },
    { title: "Hindi", isApproved: false, code: "hi", flag: "india" },
    { title: "Vietnamese", isApproved: false, code: "vi", flag: "vietnam" },
    { title: "Tamil", isApproved: false, code: "ta", flag: "india" },
    { title: "Bengali", isApproved: false, code: "bn", flag: "bangladesh" },
    { title: "Thai", isApproved: false, code: "th", flag: "thailand" },
    { title: "Tigrinya", isApproved: false, code: "ti", flag: "eritrea" },
    { title: "Ukrainian", isApproved: false, code: "uk", flag: "ukraine" },
    { title: "Kurmanji Kurdish", isApproved: false, code: "ku", flag: "kurdistan" },
    { title: "Azerbaijani", isApproved: false, code: "az", flag: "azerbaijan" },
    { title: "Armenian", isApproved: false, code: "hy", flag: "armenia" },
    { title: "Indonesian", isApproved: false, code: "id", flag: "indonesia" },
    { title: "Central Kurdish (Sorani)", isApproved: false, code: "ckb", flag: "kurdistan" },
    { title: "Georgian", isApproved: false, code: "ka", flag: "georgia" },
    { title: "Somali", isApproved: false, code: "so", flag: "somalia" },
];



// Languages whose DL question translations are not available yet. Kept in sync
// with DL_DISABLED_LANGUAGE_CODES in Gurubook-User/src/constants/languages.ts,
// where DL users can't select them either.
const DL_DISABLED_LANGUAGE_CODES = ["it", "fr", "el", "pl", "ro", "ru", "hr", "pt", "es", "tr", "ar"];

export { LANGUAGES, DL_DISABLED_LANGUAGE_CODES }