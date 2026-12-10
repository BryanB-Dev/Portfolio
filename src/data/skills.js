export const stack = [
  {
    id: 'frontend',
    label: 'Frontend',
    items: ['React', 'Next.js', 'TypeScript', 'JavaScript', 'HTML / CSS', 'Sass', 'CSS Modules', 'Tailwind CSS', 'shadcn/ui', 'Responsive design', 'React Router', 'Vite', 'React Hook Form', 'Zod', 'Recharts'],
  },
  {
    id: 'backend',
    label: 'Backend',
    items: ['Node.js', 'Express', 'REST APIs', 'Swagger', 'JWT', 'Better Auth', 'bcrypt', 'Multer', 'discord.js', 'PHP', 'Symfony'],
  },
  {
    id: 'data',
    label: 'Databases',
    items: ['SQL', 'Data modeling', 'Prisma', 'Drizzle', 'Mongoose', 'Sequelize', 'SQLite', 'MySQL', 'MongoDB'],
  },
  {
    id: 'ml',
    label: 'Data science',
    items: ['Python', 'pandas', 'NumPy', 'Matplotlib', 'Seaborn', 'Jupyter', 'Data cleaning', 'EDA', 'scikit-learn', 'Feature engineering', 'Classification', 'Model evaluation'],
  },
  {
    id: 'ai',
    label: 'AI',
    items: ['Mistral API', 'Claude API', 'Prompt engineering', 'RAG', 'LlamaIndex', 'Embeddings', 'NLP', 'LLM evaluation', 'Computer vision', 'Hugging Face', 'Pillow'],
  },
  {
    id: 'quality',
    label: 'Quality',
    items: ['Vitest', 'Jest', 'Playwright', 'Testing Library', 'ESLint', 'Prettier', 'Accessibility', 'SEO', 'Lighthouse', 'Chrome DevTools'],
  },
  {
    id: 'method',
    label: 'Method',
    items: ['Agile', 'Kanban', 'User stories', 'Technical specs', 'Tech watch', 'AI project scoping'],
  },
  {
    id: 'tools',
    label: 'Tools',
    items: ['Git', 'Docker', 'Vercel', 'GitHub Pages', 'pnpm', 'Linux', 'Figma', 'Postman'],
  },
];

export const allSkills = stack.flatMap((c) => c.items);
