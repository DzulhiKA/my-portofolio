export type Locale = 'id' | 'en';

export interface TranslationSchema {
  nav: {
    home: string;
    about: string;
    projects: string;
    skills: string;
    experience: string;
  };
  hero: {
    greeting: string;
    role: string;
    subtitle: string;
    viewProjects: string;
    contactMe: string;
    downloadCV: string;
    featuredWork: string;
  };
  about: {
    title: string;
    subtitle: string;
    yearsExp: string;
    projectsDone: string;
    techStack: string;
  };
  projects: {
    title: string;
    subtitle: string;
    viewDemo: string;
    viewCode: string;
    all: string;
    featured: string;
  };
  skills: {
    title: string;
    subtitle: string;
  };
  experience: {
    title: string;
    subtitle: string;
    work: string;
    education: string;
    present: string;
  };
  footer: {
    builtWith: string;
    copyright: string;
  };
  admin: {
    login: string;
    email: string;
    password: string;
    signIn: string;
    dashboard: string;
    editProfile: string;
    editProjects: string;
    editSkills: string;
    editExperience: string;
    save: string;
    cancel: string;
    add: string;
    delete: string;
    logout: string;
  };
  theme: {
    light: string;
    dark: string;
  };
  lang: {
    switchTo: string;
  };
}

export const translations: Record<Locale, TranslationSchema> = {
  id: {
    nav: {
      home: 'Beranda',
      about: 'Tentang',
      projects: 'Proyek',
      skills: 'Keahlian',
      experience: 'Pengalaman',
    },
    hero: {
      greeting: 'Halo, saya',
      role: 'Full Stack Developer',
      subtitle: 'Membangun aplikasi web modern, scalable, dengan kode bersih dan desain intuitif.',
      viewProjects: 'Lihat Proyek',
      contactMe: 'Hubungi Saya',
      downloadCV: 'Unduh CV',
      featuredWork: 'Proyek Unggulan',
    },
    about: {
      title: 'Tentang Saya',
      subtitle: 'Kenali saya lebih dekat',
      yearsExp: 'Tahun Pengalaman',
      projectsDone: 'Proyek Selesai',
      techStack: 'Tech Stack',
    },
    projects: {
      title: 'Proyek Saya',
      subtitle: 'Kumpulan proyek yang telah saya kerjakan',
      viewDemo: 'Lihat Demo',
      viewCode: 'Lihat Kode',
      all: 'Semua',
      featured: 'Unggulan',
    },
    skills: {
      title: 'Keahlian',
      subtitle: 'Teknologi dan tools yang saya kuasai',
    },
    experience: {
      title: 'Pengalaman',
      subtitle: 'Perjalanan karir dan pendidikan saya',
      work: 'Pekerjaan',
      education: 'Pendidikan',
      present: 'Sekarang',
    },
    footer: {
      builtWith: 'Dibuat dengan',
      copyright: 'Hak Cipta',
    },
    admin: {
      login: 'Masuk Admin',
      email: 'Email',
      password: 'Kata Sandi',
      signIn: 'Masuk',
      dashboard: 'Dashboard',
      editProfile: 'Edit Profil',
      editProjects: 'Edit Proyek',
      editSkills: 'Edit Keahlian',
      editExperience: 'Edit Pengalaman',
      save: 'Simpan',
      cancel: 'Batal',
      add: 'Tambah',
      delete: 'Hapus',
      logout: 'Keluar',
    },
    theme: {
      light: 'Mode Terang',
      dark: 'Mode Gelap',
    },
    lang: {
      switchTo: 'English',
    },
  },
  en: {
    nav: {
      home: 'Home',
      about: 'About',
      projects: 'Projects',
      skills: 'Skills',
      experience: 'Experience',
    },
    hero: {
      greeting: "Hi, I'm",
      role: 'Full Stack Developer',
      subtitle: 'Crafting modern, scalable web applications with clean code and intuitive design.',
      viewProjects: 'View Projects',
      contactMe: 'Contact Me',
      downloadCV: 'Download CV',
      featuredWork: 'Featured Work',
    },
    about: {
      title: 'About Me',
      subtitle: 'Get to know me better',
      yearsExp: 'Years Experience',
      projectsDone: 'Projects Done',
      techStack: 'Tech Stack',
    },
    projects: {
      title: 'My Projects',
      subtitle: 'A collection of projects I have worked on',
      viewDemo: 'View Demo',
      viewCode: 'View Code',
      all: 'All',
      featured: 'Featured',
    },
    skills: {
      title: 'Skills',
      subtitle: 'Technologies and tools I work with',
    },
    experience: {
      title: 'Experience',
      subtitle: 'My career journey and education',
      work: 'Work',
      education: 'Education',
      present: 'Present',
    },
    footer: {
      builtWith: 'Built with',
      copyright: 'Copyright',
    },
    admin: {
      login: 'Admin Login',
      email: 'Email',
      password: 'Password',
      signIn: 'Sign In',
      dashboard: 'Dashboard',
      editProfile: 'Edit Profile',
      editProjects: 'Edit Projects',
      editSkills: 'Edit Skills',
      editExperience: 'Edit Experience',
      save: 'Save',
      cancel: 'Cancel',
      add: 'Add',
      delete: 'Delete',
      logout: 'Logout',
    },
    theme: {
      light: 'Light Mode',
      dark: 'Dark Mode',
    },
    lang: {
      switchTo: 'Bahasa Indonesia',
    },
  },
};

export type TranslationKeys = TranslationSchema;
