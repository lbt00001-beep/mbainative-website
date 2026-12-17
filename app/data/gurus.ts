// Data: 14 AI Gurus with static profiles
// Videos will be fetched dynamically from YouTube

export interface Guru {
    id: string;
    name: string;
    title: string;
    company: string;
    photo: string;
    bio: string;
    sourceUrl: string;
    twitter?: string;
    searchQuery: string;
    doctrines: number[];
}

export const GURUS: Guru[] = [
    {
        id: "demis-hassabis",
        name: "Demis Hassabis",
        title: "Investigación en IA",
        company: "Premio Nobel de Química 2024",
        photo: "/images/gurus/demis-hassabis.jpg",
        bio: "Galardonado junto con John Jumper por predicción de estructuras de proteínas; la otra mitad del Nobel de Química 2024 correspondió a David Baker.",
        sourceUrl: "https://www.nobelprize.org/prizes/chemistry/2024/summary/",
        twitter: "demishassabis",
        searchQuery: "Demis Hassabis AI interview",
        doctrines: [1, 9]
    },
    {
        id: "yann-lecun",
        name: "Yann LeCun",
        title: "Investigación en aprendizaje profundo",
        company: "Premio Turing 2018",
        photo: "/images/gurus/yann-lecun.jpg",
        bio: "Compartió el Premio Turing 2018 con Yoshua Bengio y Geoffrey Hinton por sus contribuciones al aprendizaje profundo.",
        sourceUrl: "https://awards.acm.org/binaries/content/assets/press-releases/2019/march/turing-award-2018.pdf",
        twitter: "ylecun",
        searchQuery: "Yann LeCun AI lecture",
        doctrines: [3]
    },
    {
        id: "yoshua-bengio",
        name: "Yoshua Bengio",
        title: "Investigación en aprendizaje profundo",
        company: "Premio Turing 2018",
        photo: "/images/gurus/yoshua-bengio.jpg",
        bio: "Compartió el Premio Turing 2018 con Geoffrey Hinton y Yann LeCun por sus contribuciones al aprendizaje profundo.",
        sourceUrl: "https://awards.acm.org/binaries/content/assets/press-releases/2019/march/turing-award-2018.pdf",
        twitter: "yoshuabengio",
        searchQuery: "Yoshua Bengio AI safety",
        doctrines: [7]
    },
    {
        id: "geoffrey-hinton",
        name: "Geoffrey Hinton",
        title: "Investigación en redes neuronales",
        company: "Premio Nobel de Física 2024",
        photo: "/images/gurus/geoffrey-hinton.jpg",
        bio: "Compartió el Nobel de Física 2024 con John Hopfield por trabajos fundamentales para el aprendizaje automático con redes neuronales artificiales.",
        sourceUrl: "https://www.nobelprize.org/prizes/physics/2024/summary/",
        searchQuery: "Geoffrey Hinton AI warning",
        doctrines: [7]
    },
    {
        id: "gary-marcus",
        name: "Gary Marcus",
        title: "Ciencia cognitiva y crítica de IA",
        company: "Trayectoria académica y divulgación",
        photo: "/images/gurus/gary-marcus.jpg",
        bio: "Investiga y escribe sobre cognición, límites de la IA y enfoques de aprendizaje. Su perspectiva se presenta como una posición en debate, no como consenso.",
        sourceUrl: "https://www.bostonreview.net/authors/gary-marcus/",
        twitter: "garymarcus",
        searchQuery: "Gary Marcus AI criticism",
        doctrines: [1]
    },
    {
        id: "sam-altman",
        name: "Sam Altman",
        title: "Emprendimiento y dirección",
        company: "OpenAI · trayectoria",
        photo: "/images/gurus/sam-altman.jpg",
        bio: "Figura de la dirección y el desarrollo de OpenAI. Sus propuestas sobre IA se analizan como posiciones de un participante de la industria.",
        sourceUrl: "https://openai.com/our-structure/",
        twitter: "sama",
        searchQuery: "Sam Altman AI interview",
        doctrines: [1]
    },
    {
        id: "ilya-sutskever",
        name: "Ilya Sutskever",
        title: "Investigación y emprendimiento",
        company: "OpenAI / SSI · trayectoria",
        photo: "/images/gurus/ilya-sutskever.jpg",
        bio: "Investigador y cofundador de OpenAI; posteriormente cofundó Safe Superintelligence. Sus intervenciones aportan una perspectiva técnica sobre capacidades y seguridad.",
        sourceUrl: "https://ssi.inc/",
        searchQuery: "Ilya Sutskever AI interview",
        doctrines: [6]
    },
    {
        id: "dario-amodei",
        name: "Dario Amodei",
        title: "Investigación y emprendimiento",
        company: "Anthropic · cofundador",
        photo: "/images/gurus/dario-amodei.jpg",
        bio: "Cofundador de Anthropic, después de trabajar en OpenAI. La empresa desarrolla Claude y publica trabajos sobre capacidades y seguridad.",
        sourceUrl: "https://www.anthropic.com/company",
        twitter: "DarioAmodei",
        searchQuery: "Dario Amodei Anthropic interview",
        doctrines: [5]
    },
    {
        id: "karen-hao",
        name: "Karen Hao",
        title: "Periodismo de investigación",
        company: "Autora de Empire of AI",
        photo: "/images/gurus/karen-hao.jpg",
        bio: "Periodista que investiga las consecuencias sociales de la IA y autora de Empire of AI, publicado en 2025.",
        sourceUrl: "https://karendhao.com/about",
        twitter: "karendhao",
        searchQuery: "Karen Hao AI journalism",
        doctrines: [10]
    },
    {
        id: "mustafa-suleyman",
        name: "Mustafa Suleyman",
        title: "Emprendimiento y dirección",
        company: "DeepMind / Microsoft · trayectoria",
        photo: "/images/gurus/mustafa-suleyman.jpg",
        bio: "Cofundador de DeepMind y de Inflection AI; se incorporó a Microsoft AI en 2024.",
        sourceUrl: "https://blogs.microsoft.com/blog/2024/03/19/mustafa-suleyman-deepmind-and-inflection-co-founder-joins-microsoft-to-lead-copilot/",
        twitter: "mustaborafasul",
        searchQuery: "Mustafa Suleyman AI interview",
        doctrines: [2]
    },
    {
        id: "fei-fei-li",
        name: "Fei-Fei Li",
        title: "Investigación en visión artificial",
        company: "Stanford · trayectoria",
        photo: "/images/gurus/fei-fei-li.jpg",
        bio: "Investigadora asociada al proyecto ImageNet y al desarrollo de la visión artificial. Defiende un enfoque de IA centrado en las personas.",
        sourceUrl: "https://profiles.stanford.edu/fei-fei-li",
        twitter: "drfeifei",
        searchQuery: "Fei-Fei Li AI interview",
        doctrines: [8]
    },
    {
        id: "jensen-huang",
        name: "Jensen Huang",
        title: "Emprendimiento y dirección",
        company: "NVIDIA · cofundador",
        photo: "/images/gurus/jensen-huang.jpg",
        bio: "Cofundador de NVIDIA. Sus intervenciones sobre cómputo e infraestructura se analizan como perspectiva de un proveedor tecnológico.",
        sourceUrl: "https://nvidianews.nvidia.com/bios/jensen-huang",
        searchQuery: "Jensen Huang NVIDIA AI",
        doctrines: [1, 2]
    },
    {
        id: "andrew-ng",
        name: "Andrew Ng",
        title: "Investigación y educación",
        company: "DeepLearning.AI / Coursera · trayectoria",
        photo: "/images/gurus/andrew-ng.jpg",
        bio: "Investigador y educador; cofundador de Coursera y fundador de DeepLearning.AI. Promueve formación y aplicaciones prácticas de aprendizaje automático.",
        sourceUrl: "https://www.deeplearning.ai/about/",
        twitter: "AndrewYNg",
        searchQuery: "Andrew Ng AI course lecture",
        doctrines: [8]
    },
    {
        id: "andrej-karpathy",
        name: "Andrej Karpathy",
        title: "Investigación y educación",
        company: "Trayectoria en Tesla y OpenAI",
        photo: "/images/gurus/andrej-karpathy.png",
        bio: "Investigador con trayectoria en Tesla y OpenAI, autor de materiales educativos sobre redes neuronales y modelos de lenguaje.",
        sourceUrl: "https://karpathy.ai/",
        twitter: "karpathy",
        searchQuery: "Andrej Karpathy AI tutorial",
        doctrines: [1]
    }
];

export const getGuruById = (id: string): Guru | undefined => {
    return GURUS.find(g => g.id === id);
};

export const getGurusByDoctrine = (doctrineId: number): Guru[] => {
    return GURUS.filter(g => g.doctrines.includes(doctrineId));
};
