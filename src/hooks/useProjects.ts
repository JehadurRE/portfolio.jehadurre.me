import { useState, useEffect, useCallback } from 'react';
import decodeBase64UTF8 from '../utils/DecodeUTF';
import { curatedProjects } from '../data/portfolio';

export interface Project {
  id: number;
  name: string;
  description: string;
  html_url: string;
  homepage?: string;
  stargazers_count: number;
  forks_count: number;
  language: string;
  topics: string[];
  updated_at: string;
  owner: {
    login: string;
  };
}

export interface ProjectModal {
  project: Project;
  readme: string;
  loading: boolean;
}

export const useProjects = () => {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedProject, setSelectedProject] = useState<ProjectModal | null>(null);
  const [readmeCache, setReadmeCache] = useState<Record<number, string>>({});

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await fetch(
          "https://api.github.com/users/JehadurRE/repos?sort=updated&per_page=50"
        );
        const data = await response.json();

        const liveByName = new Map<string, Project>(
          (Array.isArray(data) ? data : []).map((repo: Project) => [repo.name.toLowerCase(), repo])
        );
        // Curated order first (flagship first, bangla-normalize 13th), enriched
        // with live GitHub data when available; then any other live repos.
        const merged: Project[] = curatedProjects.map((curated) => {
          const live = liveByName.get(curated.name.toLowerCase());
          return live ? { ...curated, ...live, description: live.description || curated.description } : curated;
        });
        const seen = new Set(merged.map((project) => project.name.toLowerCase()));
        for (const repo of (Array.isArray(data) ? data : []) as Project[]) {
          if (!seen.has(repo.name.toLowerCase()) && (repo.topics?.includes('jehadurre') || repo.stargazers_count > 0)) {
            merged.push(repo);
          }
        }
        setProjects(merged);
      } catch (error: unknown) {
        console.error("Error fetching projects:", error);
        setProjects(curatedProjects);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const fetchReadme = useCallback(async (project: Project) => {
    if (readmeCache[project.id]) {
      console.log("Using cached README for:", project.name);
      setSelectedProject({
        project,
        readme: readmeCache[project.id],
        loading: false,
      });
      return;
    }

    console.log("Fetching README for:", project.name);

    setSelectedProject({
      project,
      readme: "",
      loading: true,
    });

    try {
      const response = await fetch(
        `https://api.github.com/repos/${project.owner.login}/${project.name}/readme`,
        {
          headers: {
            Accept: "application/vnd.github.v3+json",
          },
        }
      );

      if (response.ok) {
        const data = await response.json();
        const readmeContent = decodeBase64UTF8(data.content);
        console.log("README fetched successfully");
        setReadmeCache(prev => ({ ...prev, [project.id]: readmeContent }));
        setSelectedProject((prev) =>
          prev
            ? {
                ...prev,
                readme: readmeContent,
                loading: false,
              }
            : null
        );
      } else {
        throw new Error(`GitHub API responded with status: ${response.status}`);
      }
    } catch (error: unknown) {
      console.error("Error fetching README:", error);
      const fallbackReadme = `# ${project.name}\n\n${project.description || "No description available"}\n\n## Overview\n\nThis is a ${project.language || "software"} project that demonstrates various programming concepts and best practices.\n\n## Features\n\n- Modern architecture and clean code\n- Well-structured and maintainable codebase\n- Comprehensive documentation\n- Following industry best practices\n\n## Technologies Used\n\n${project.topics && project.topics.length > 0 ? project.topics.map((topic) => `- ${topic}`).join("\n") : "- Modern development stack"}\n\n## Getting Started\n\n### Prerequisites\n\nMake sure you have the following installed:\n- Git\n- ${project.language === "JavaScript" || project.language === "TypeScript" ? "Node.js and npm" : project.language || "Required runtime"}\n\n### Installation\n\n1. Clone the repository:\n\`\`\`bash\ngit clone ${project.html_url}\ncd ${project.name}\n\`\`\`\n\n2. Install dependencies:\n\`\`\`bash\n${project.language === "JavaScript" || project.language === "TypeScript" ? "npm install" : "# Install dependencies as per project requirements"}\n\`\`\`\n\n3. Run the project:\n\`\`\`bash\n${project.language === "JavaScript" || project.language === "TypeScript" ? "npm start" : "# Run the project as per instructions"}\n\`\`\`\n\n## Contributing\n\nContributions are welcome! Please feel free to submit a Pull Request.\n\n## License\n\nThis project is open source and available under the [MIT License](LICENSE).\n\n## Contact\n\nFor any questions or suggestions, feel free to reach out:\n- GitHub: [@${project.owner.login}](https://github.com/${project.owner.login})\n- Email: emran.jehadur@gmail.com\n\n---\n\n⭐ If you found this project helpful, please give it a star!`;
      setReadmeCache(prev => ({ ...prev, [project.id]: fallbackReadme }));
      setSelectedProject((prev) =>
        prev
          ? {
              ...prev,
              readme: fallbackReadme,
              loading: false,
            }
          : null
      );
    }
  }, [readmeCache, setReadmeCache, setSelectedProject]);

  return { projects, loading, selectedProject, setSelectedProject, fetchReadme, readmeCache, setReadmeCache };
};
