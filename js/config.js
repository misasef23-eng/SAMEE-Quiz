export const CONFIG = {
  APP_NAME: 'SAMEE Quiz',
  VERSION: 'v3.0 PWA',
  STORAGE_MODE: 'local', // 'local' | 'sheets' (sau này đổi thành 'sheets' là chạy Google Sheets)
  API_URL: 'YOUR_GOOGLE_APPS_SCRIPT_WEB_APP_URL',
  DEFAULT_GRADE: '12',
  GRADES: [
    { id: '12', label: 'Lớp 12', badge: 'Trọng tâm' },
    { id: '11', label: 'Lớp 11' }
  ],
  SUBJECTS: ['Toán', 'Hóa', 'Sinh'],
  CONTACT: {
    teacher: 'Giáo viên phụ trách SAMEE',
    email: 'contact@samee-quiz.local',
    channel: 'Zalo / Messenger lớp học',
    location: 'Hà Nội, Việt Nam'
  }
};
