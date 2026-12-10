export const stack = [
  {
    id: 'frontend',
    label: 'Frontend',
    items: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'Vite', 'Tailwind CSS', 'shadcn/ui', 'Sass', 'HTML / CSS', 'React Hook Form', 'Zod', 'Recharts'],
  },
  {
    id: 'backend',
    label: 'Backend',
    items: ['Node.js', 'Express', 'REST APIs', 'Swagger', 'JWT', 'Better Auth', 'bcrypt', 'discord.js', 'PHP', 'Symfony'],
  },
  {
    id: 'data',
    label: 'Data',
    items: ['Prisma', 'Drizzle', 'Mongoose', 'Sequelize', 'SQLite', 'MongoDB', 'MySQL'],
  },
  {
    id: 'ai',
    label: 'AI',
    items: ['Mistral API', 'Claude API', 'LlamaIndex', 'RAG', 'Hugging Face', 'Python', 'Jupyter', 'NumPy', 'Pillow', 'Matplotlib'],
  },
  {
    id: 'quality',
    label: 'Quality',
    items: ['Vitest', 'Jest', 'Playwright', 'Testing Library', 'ESLint', 'Prettier', 'Accessibility', 'SEO'],
  },
  {
    id: 'tools',
    label: 'Tools',
    items: ['Git', 'Docker', 'Vercel', 'GitHub Pages', 'pnpm', 'Linux', 'Figma', 'Postman'],
  },
];

export const allSkills = stack.flatMap((c) => c.items);
