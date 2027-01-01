/* All the words on the page. Change them here and nothing else needs to move. */
const ME = {
  first: 'Zineddine', last: 'Guedj', arabic: 'زين الدين',
  bio: "Hi, I'm Zineddine. I turn businesses into designs worth looking at, the way the old artists did.",
  facts: [['Work', 'Developer'], ['Age', '19'], ['From', 'Sétif'], ['School', 'ENSIA, Algiers']]
};

/* The menu, one word per section */
const MENU = ['Home', 'Projects', 'Tools', 'Demo', 'Contact', 'Work'];

/* Your projects. The first three show in the Projects section; all of them show on the "View more" page.
   Copy a line to add one, delete a line to remove one.
   kind: 'Client work', 'Personal project' or 'School project', or '' to show nothing. It shows in the Projects section.
   tools, year: shown on the "View more" page.
   image: a picture in the assets folder, such as 'assets/shop.jpg'. link: the full web address. */
const MY_PROJECTS = [
  { name: 'Sodam Pastry', kind: 'Client Work', about: 'Website for a home-based pastry', tools: 'HTML, CSS, JavaScript', year: '2026', image: 'assets/sodam-pastry-project.png', link: 'https://sodam-pastry.pages.dev' },
  { name: 'Kiddie', kind: 'Demo (front-end only)', about: 'Handmade clothes for children', tools: 'React, TypeScript', year: '2027', image: 'assets/kiddie.png', link: 'https://kiddie-fashionkids.vercel.app' },
  { name: 'Elegancia', kind: 'Client work', about: 'A shop for T-shirts and hoodies', tools: 'Next.js, React, TypeScript', year: '2026', image: 'assets/elegancia.png', link: 'https://elegancia-off.vercel.app' },
  { name: 'The Nest', kind: 'Client work', about: 'A menswear shop in Algiers', tools: 'React, TypeScript', year: '2026', image: 'assets/the-nest.png', link: 'https://the-nest-jet-one.vercel.app' },
  { name: 'Caba Class Original', kind: 'Client work', about: 'A clothing shop', tools: 'Node.js, React', year: '2026', image: 'assets/caba-class.png', link: 'https://caba-class.vercel.app' },
  { name: 'Elbahdja Jewels', kind: 'Client work', about: 'A full shop of elbahdja', tools: 'Node.js, React, TypeScript', year: '2026', image: 'assets/el-bahdja.jpg', link: 'https://elbahdja-jewels.vercel.app' },
  { name: 'Churros Setif', kind: 'Client work', about: 'Menu for Churros', tools: 'Node.js, React, TypeScript', year: '2026', image: 'assets/churros-setif.jpg', link: 'https://churros-setif.vercel.app' }
];
  
/* Contact. These also fill the footer. Leave the quotes empty to hide a line. */
const CONTACT = {
  email: 'zineddine.guedj@gmail.com',
  whatsapp: '213697053397', // number with country code, digits only
  instagram: 'zuincy', // user name without @
  github: 'zineddine-guedj' // user name
};

/* name, a line that says "Zineddine" in that language or tool, what it does */
const SKILLS = {
  left: [
    ['HTML', '<h1>Zineddine</h1>', 'gives a page its structure'],
    ['CSS', '.zineddine { color: gold }', 'gives it colour, type and layout'],
    ['JavaScript', 'console.log("Zineddine")', 'makes it move and answer'],
    ['TypeScript', 'const me: string = "Zineddine"', 'catches mistakes before you do'],
    ['Tailwind CSS', '<h1 class="text-amber-400">', 'styles straight in the markup'],
    ['React', '<Zineddine />', 'builds a page from parts']],
  right: [
    ['Figma', 'Frame / Zineddine', 'is where a design starts'],
    ['PHP', 'echo "Zineddine";', 'builds pages on the server'],
    ['Python', 'print("Zineddine")', 'handles data, scripts and AI'],
    ['C++', 'std::cout << "Zineddine";', 'goes close to the machine'],
    ['Oracle', "SELECT 'Zineddine' FROM dual;", 'keeps the data in order'],
    ['Linux', '/home/zineddine', 'runs underneath it all']],
  row: [
    ['Bash', 'echo "Zineddine"', 'automates the dull parts'],
    ['Git', 'git commit -m "Zineddine"', 'remembers every version'],
    ['GitHub', 'gh repo create zineddine', 'is where the code lives'],
    ['Claude Code', 'claude "Hi, I am Zineddine"', 'is a second pair of hands']]
};

const LAYERS = [['Structure', 'HTML'], ['Style', 'CSS'], ['Motion', 'JavaScript']];

/* The last scene */
const PROJECTS = ['Brand', 'Shop', 'Service'];
