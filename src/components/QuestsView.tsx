/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { FolderGit2, CheckCircle2, Circle, Trophy, Terminal, Code2, PlusCircle, Trash2, X, ExternalLink, Github, Layers } from 'lucide-react';
import { audioSynth } from '../utils/audio';

export interface ProjectFeature {
  id: string;
  title: string;
  isCompleted: boolean;
}

export interface Project {
  id: string;
  title: string;
  category: 'INTERFACE' | 'BACKEND' | 'FULLSTACK' | 'MOBILE' | 'DATA';
  status: 'IN_PROGRESS' | 'COMPLETED' | 'ON_HOLD';
  techStack: string[];
  description: string;
  features: ProjectFeature[];
  githubUrl?: string;
  liveUrl?: string;
  completionXP: number;
}

interface ProjectsViewProps {
  projects?: Project[];
  onAddProject?: (project: Project) => void;
  onDeleteProject?: (id: string) => void;
  onToggleFeature?: (projectId: string, featureId: string) => void;
  onCompleteProject?: (id: string) => void;
}

// Mock Data jika belum ada prop projects yang di-pass
const DEFAULT_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    title: 'Cyberpunk HUD Dashboard',
    category: 'INTERFACE',
    status: 'IN_PROGRESS',
    techStack: ['REACT', 'TYPESCRIPT', 'TAILWIND', 'LUCIDE'],
    description: 'Antarmuka futuristik bertema Sci-Fi/HUD dengan analitik real-time dan efek suara synthesizer web audio.',
    features: [
      { id: 'f1', title: 'Integrasi Audio Synthesizer', isCompleted: true },
      { id: 'f2', title: 'Komponen Visualizer Gelombang', isCompleted: true },
      { id: 'f3', title: 'Responsive Grid Design untuk Mobile & Desktop', isCompleted: false },
    ],
    githubUrl: 'https://github.com',
    liveUrl: 'https://demo.com',
    completionXP: 1500,
  },
  {
    id: 'proj-2',
    title: 'Neural API Gateway',
    category: 'BACKEND',
    status: 'COMPLETED',
    techStack: ['NODE.JS', 'EXPRESS', 'REDIS', 'DOCKER'],
    description: 'Gateway microservices berperforma tinggi dengan rate limiter terdistribusi dan caching layer.',
    features: [
      { id: 'f1', title: 'Otentikasi JWT & Management Session', isCompleted: true },
      { id: 'f2', title: 'Rate Limiting dengan Redis Store', isCompleted: true },
    ],
    githubUrl: 'https://github.com',
    completionXP: 2000,
  }
];

export const ProjectsView: React.FC<ProjectsViewProps> = ({
  projects = DEFAULT_PROJECTS,
  onAddProject,
  onDeleteProject,
  onToggleFeature,
  onCompleteProject,
}) => {
  const [selectedProjectId, setSelectedProjectId] = useState<string>(projects[0]?.id || '');
  const [activeCategory, setActiveCategory] = useState<string>('ALL');
  
  // Modal State untuk Tambah Proyek Baru
  const [isAddingProject, setIsAddingProject] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newCategory, setNewCategory] = useState<'INTERFACE' | 'BACKEND' | 'FULLSTACK' | 'MOBILE' | 'DATA'>('FULLSTACK');
  const [newDesc, setNewDesc] = useState('');
  const [newTechStack, setNewTechStack] = useState('');
  const [newFeatures, setNewFeatures] = useState('');
  const [newGithubUrl, setNewGithubUrl] = useState('');
  const [newLiveUrl, setNewLiveUrl] = useState('');

  const selectedProject = projects.find((p) => p.id === selectedProjectId);

  const handleProjectSelect = (id: string) => {
    audioSynth.playClick();
    setSelectedProjectId(id);
  };

  const handleToggleFeatureClick = (featureId: string) => {
    audioSynth.playClick();
    if (onToggleFeature && selectedProject) {
      onToggleFeature(selectedProject.id, featureId);
    }
  };

  const handleAddProjectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim() || !newDesc.trim()) {
      audioSynth.playAlert();
      return;
    }

    const techArray = newTechStack
      .split(',')
      .map((t) => t.trim().toUpperCase())
      .filter((t) => t.length > 0);

    const featureList: ProjectFeature[] = newFeatures
      .split('\n')
      .map((f, i) => ({
        id: `feat-${Date.now()}-${i}`,
        title: f.trim(),
        isCompleted: false,
      }))
      .filter((f) => f.title.length > 0);

    const newProject: Project = {
      id: `proj-${Date.now()}`,
      title: newTitle,
      category: newCategory,
      status: 'IN_PROGRESS',
      techStack: techArray.length > 0 ? techArray : [newCategory],
      description: newDesc,
      features: featureList.length > 0 ? featureList : [{ id: 'f-def', title: 'Initial MVP Setup', isCompleted: false }],
      githubUrl: newGithubUrl.trim() || undefined,
      liveUrl: newLiveUrl.trim() || undefined,
      completionXP: 1000,
    };

    audioSynth.playSuccess();
    if (onAddProject) onAddProject(newProject);
    setSelectedProjectId(newProject.id);
    setIsAddingProject(false);

    // Reset Form
    setNewTitle('');
    setNewCategory('FULLSTACK');
    setNewDesc('');
    setNewTechStack('');
    setNewFeatures('');
    setNewGithubUrl('');
    setNewLiveUrl('');
  };

  const handleDeleteProjectClick = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    audioSynth.playAlert();
    if (onDeleteProject) onDeleteProject(id);
    if (selectedProjectId === id) {
      const remaining = projects.filter(p => p.id !== id);
      if (remaining.length > 0) {
        setSelectedProjectId(remaining[0].id);
      }
    }
  };

  const categories = ['ALL', 'INTERFACE', 'BACKEND', 'FULLSTACK', 'MOBILE', 'DATA'];

  const filteredProjects = projects.filter((p) => {
    if (activeCategory === 'ALL') return true;
    return p.category === activeCategory;
  });

  // Perhitungan persentase progres
  const calculateProgress = (proj: Project) => {
    if (!proj.features || proj.features.length === 0) return proj.status === 'COMPLETED' ? 100 : 0;
    const completedCount = proj.features.filter(f => f.isCompleted).length;
    return Math.round((completedCount / proj.features.length) * 100);
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 w-full" id="projects_view">
      
      {/* Left Column: Project Listing (5/12 width) */}
      <div className="lg:col-span-5 flex flex-col gap-4">
        <div className="flex justify-between items-center mb-1">
          <div className="flex items-center gap-2">
            <FolderGit2 className="w-5 h-5 text-hud-blue" />
            <h2 className="text-xl font-display font-bold text-white tracking-wide">
              PROJECTS_PORTFOLIO
            </h2>
          </div>
          <button
            onClick={() => {
              audioSynth.playClick();
              setIsAddingProject(true);
            }}
            className="flex items-center gap-1.5 px-3 py-1.5 bg-hud-blue/15 hover:bg-hud-blue/25 border border-hud-blue/30 hover:border-hud-blue/50 text-hud-blue font-mono text-[11px] tracking-wider rounded-lg transition-all cursor-pointer"
          >
            <PlusCircle className="w-3.5 h-3.5" />
            CREATE_PROJECT
          </button>
        </div>

        {/* Filter Category Tabs */}
        <div className="flex flex-wrap gap-1.5 bg-white/[0.02] border border-white/5 p-1 rounded-lg">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => {
                audioSynth.playClick();
                setActiveCategory(cat);
              }}
              className={`flex-1 min-w-[60px] text-center py-1.5 text-[10px] font-mono tracking-widest rounded-md uppercase transition-all cursor-pointer ${
                activeCategory === cat
                  ? 'bg-hud-blue text-black font-extrabold shadow-[0_0_8px_rgba(0,240,255,0.25)]'
                  : 'text-hud-text-dim hover:text-white hover:bg-white/5'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Projects Scroll List */}
        <div className="flex flex-col gap-2.5 max-h-[600px] overflow-y-auto pr-1 scrollbar-hidden">
          {filteredProjects.length === 0 ? (
            <div className="text-center py-12 hud-glass rounded-lg text-hud-text-dim text-sm">
              Tidak ada proyek terdeteksi pada kategori ini.
            </div>
          ) : (
            filteredProjects.map((project) => {
              const isSelected = project.id === selectedProjectId;
              const isCompleted = project.status === 'COMPLETED';
              const progress = calculateProgress(project);

              return (
                <div
                  key={project.id}
                  onClick={() => handleProjectSelect(project.id)}
                  className={`hud-glass p-4 rounded-xl border transition-all cursor-pointer relative group flex justify-between items-start ${
                    isSelected 
                      ? 'border-hud-blue/40 bg-hud-blue/[0.03] shadow-[0_0_15px_rgba(0,240,255,0.08)]' 
                      : 'border-white/5 hover:border-white/15'
                  }`}
                >
                  <div className="flex flex-col gap-1.5 flex-1 pr-2">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-mono text-hud-text-dim uppercase tracking-wider">
                        {project.category} // {progress}% DONE
                      </span>
                      {isCompleted && (
                        <span className="w-1.5 h-1.5 rounded-full bg-hud-green" />
                      )}
                    </div>
                    
                    <h3 className={`text-md font-display font-bold transition-all ${
                      isSelected ? 'text-hud-blue' : 'text-white'
                    }`}>
                      {project.title}
                    </h3>

                    {/* Progress Bar */}
                    <div className="w-full bg-black/40 h-1.5 rounded-full overflow-hidden border border-white/5 my-1">
                      <div 
                        className={`h-full transition-all duration-300 ${isCompleted ? 'bg-hud-green' : 'bg-hud-blue'}`}
                        style={{ width: `${progress}%` }}
                      />
                    </div>

                    <div className="flex flex-wrap gap-1 mt-1">
                      {project.techStack.map(tech => (
                        <span key={tech} className="text-[8px] font-mono bg-white/5 border border-white/10 text-hud-text-dim px-1 rounded">
                          {tech}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="flex flex-col items-end gap-3 self-stretch justify-between pl-2">
                    <span className={`text-[9px] font-mono font-bold px-1.5 py-0.5 rounded uppercase tracking-wider ${
                      isCompleted 
                        ? 'text-hud-green bg-hud-green/10 border border-hud-green/20' 
                        : 'text-hud-blue bg-hud-blue/10 border border-hud-blue/20'
                    }`}>
                      {project.status.replace('_', ' ')}
                    </span>

                    {onDeleteProject && (
                      <button
                        onClick={(e) => handleDeleteProjectClick(project.id, e)}
                        className="text-hud-text-dim hover:text-red-400 p-1 rounded hover:bg-white/5 transition-colors cursor-pointer"
                        title="Delete Project"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Right Column: Project Details (7/12 width) */}
      <div className="lg:col-span-7">
        {selectedProject ? (
          <div className="hud-glass p-6 rounded-xl border border-white/10 flex flex-col gap-5 h-full relative overflow-hidden">
            
            {/* Background elements */}
            <div className="absolute top-0 right-0 w-48 h-48 bg-hud-blue/5 rounded-full blur-3xl pointer-events-none" />

            <div className="flex flex-wrap justify-between items-center gap-2 border-b border-white/5 pb-3">
              <span className="text-[10px] font-mono text-hud-text-dim uppercase tracking-widest">
                PROJECT_ID: {selectedProject.id.toUpperCase()} // CATEGORY: {selectedProject.category}
              </span>
              <span className={`text-xs font-mono font-bold uppercase tracking-widest ${
                selectedProject.status === 'COMPLETED' ? 'text-hud-green' : 'text-hud-blue'
              }`}>
                {selectedProject.status.replace('_', ' ')}
              </span>
            </div>

            <div>
              <h2 className="text-2xl font-display font-extrabold text-white mb-2 leading-tight">
                {selectedProject.title}
              </h2>
              <p className="text-hud-text-dim text-sm font-sans leading-relaxed">
                {selectedProject.description}
              </p>
            </div>

            {/* Links / Repositories */}
            {(selectedProject.githubUrl || selectedProject.liveUrl) && (
              <div className="flex gap-3">
                {selectedProject.githubUrl && (
                  <a
                    href={selectedProject.githubUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-3 py-1.5 bg-white/5 hover:bg-white/10 border border-white/10 text-white rounded-lg text-xs font-mono transition-all"
                  >
                    <Github className="w-3.5 h-3.5" />
                    REPOSITORY
                  </a>
                )}
                {selectedProject.liveUrl && (
                  <a
                    href={selectedProject.liveUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 px-3 py-1.5 bg-hud-blue/10 hover:bg-hud-blue/20 border border-hud-blue/30 text-hud-blue rounded-lg text-xs font-mono transition-all"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    LIVE_DEMO
                  </a>
                )}
              </div>
            )}

            {/* Project Modules & Deliverables checklist */}
            <div className="flex flex-col gap-3">
              <div className="flex justify-between items-center">
                <span className="text-[10px] font-mono text-hud-blue font-bold tracking-widest">
                  MODULES_&_DELIVERABLES:
                </span>
                <span className="text-[10px] font-mono text-hud-text-dim">
                  {calculateProgress(selectedProject)}% COMPLETED
                </span>
              </div>

              <div className="flex flex-col gap-2">
                {selectedProject.features.map((feature) => (
                  <div 
                    key={feature.id}
                    onClick={() => handleToggleFeatureClick(feature.id)}
                    className={`flex items-start gap-3 p-3 rounded-lg border transition-all select-none cursor-pointer ${
                      feature.isCompleted
                        ? 'border-hud-green/20 bg-hud-green/[0.02]'
                        : 'border-white/5 hover:border-white/10 hover:bg-white/[0.01]'
                    }`}
                  >
                    {feature.isCompleted ? (
                      <CheckCircle2 className="w-4 h-4 mt-0.5 shrink-0 text-hud-green" />
                    ) : (
                      <Circle className="w-4 h-4 mt-0.5 shrink-0 text-hud-text-dim group-hover:text-white" />
                    )}
                    <span className={`text-xs font-mono leading-relaxed ${
                      feature.isCompleted ? 'text-hud-text-dim line-through decoration-white/20' : 'text-white'
                    }`}>
                      {feature.title}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tech Stack Footer Info */}
            <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-4 mt-auto">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-hud-blue/10 rounded-lg border border-hud-blue/20">
                  <Layers className="w-5 h-5 text-hud-blue" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-mono text-hud-text-dim">TOTAL_TECH_STACK</span>
                  <span className="text-xs font-display font-bold text-white">
                    {selectedProject.techStack.join(', ')}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <div className="p-2 bg-hud-purple/10 rounded-lg border border-hud-purple/20">
                  <Trophy className="w-5 h-5 text-hud-purple" />
                </div>
                <div className="flex flex-col">
                  <span className="text-[9px] font-mono text-hud-text-dim">REWARD_XP</span>
                  <span className="text-xs font-display font-bold text-white">+{selectedProject.completionXP} XP</span>
                </div>
              </div>
            </div>

            {/* Complete Project Button */}
            {selectedProject.status !== 'COMPLETED' && onCompleteProject && (
              <button
                onClick={() => {
                  audioSynth.playSuccess();
                  onCompleteProject(selectedProject.id);
                }}
                className="w-full py-3 bg-hud-blue hover:bg-hud-blue/90 text-black font-display font-extrabold text-xs tracking-widest rounded-lg flex items-center justify-center gap-2 transition-all shadow-[0_0_15px_rgba(0,240,255,0.2)] cursor-pointer uppercase hud-clip-br mt-2"
              >
                <Code2 className="w-4 h-4" />
                MARK_PROJECT_AS_COMPLETED
              </button>
            )}

          </div>
        ) : (
          <div className="hud-glass p-12 rounded-xl border border-white/10 text-center text-hud-text-dim text-sm h-full flex flex-col justify-center items-center">
            Pilih proyek dari daftar di sebelah kiri untuk melihat detail.
          </div>
        )}
      </div>

      {/* Add Custom Project Modal */}
      {isAddingProject && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="hud-glass rounded-xl border border-white/15 p-6 w-full max-w-xl flex flex-col gap-4 animate-in fade-in zoom-in duration-200">
            <div className="flex justify-between items-center border-b border-white/10 pb-3">
              <h3 className="text-lg font-display font-bold text-white flex items-center gap-2">
                <PlusCircle className="w-5 h-5 text-hud-blue" />
                INITIATE_NEW_PROJECT
              </h3>
              <button
                onClick={() => {
                  audioSynth.playClick();
                  setIsAddingProject(false);
                }}
                className="text-hud-text-dim hover:text-white p-1 rounded hover:bg-white/5 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddProjectSubmit} className="flex flex-col gap-4 max-h-[80vh] overflow-y-auto pr-1">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-mono text-hud-blue tracking-wider">PROJECT_TITLE</label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="e.g. E-Commerce Microservices"
                    className="bg-black/40 border border-white/10 focus:border-hud-blue rounded-lg px-3 py-2 text-xs text-white outline-none font-mono"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-mono text-hud-blue tracking-wider">CATEGORY</label>
                  <select
                    value={newCategory}
                    onChange={(e: any) => setNewCategory(e.target.value)}
                    className="bg-black/40 border border-white/10 focus:border-hud-blue rounded-lg px-3 py-2 text-xs text-white outline-none font-mono"
                  >
                    <option value="INTERFACE">INTERFACE (Frontend)</option>
                    <option value="BACKEND">BACKEND (API/Server)</option>
                    <option value="FULLSTACK">FULLSTACK (Web Application)</option>
                    <option value="MOBILE">MOBILE (Android/iOS)</option>
                    <option value="DATA">DATA (AI/ML Pipeline)</option>
                  </select>
                </div>
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-mono text-hud-blue tracking-wider">TECH_STACK (COMMA SEPARATED)</label>
                <input
                  type="text"
                  value={newTechStack}
                  onChange={(e) => setNewTechStack(e.target.value)}
                  placeholder="e.g. REACT, NODEJS, POSTGRESQL, DOCKER"
                  className="bg-black/40 border border-white/10 focus:border-hud-blue rounded-lg px-3 py-2 text-xs text-white outline-none font-mono"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-mono text-hud-blue tracking-wider">DESCRIPTION</label>
                <textarea
                  required
                  rows={2}
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="Penjelasan singkat mengenai tujuan dan arsitektur proyek..."
                  className="bg-black/40 border border-white/10 focus:border-hud-blue rounded-lg px-3 py-2 text-xs text-white outline-none font-sans"
                />
              </div>

              <div className="flex flex-col gap-1">
                <label className="text-[10px] font-mono text-hud-blue tracking-wider">DELIVERABLES / FEATURES (1 PER BARIS)</label>
                <textarea
                  rows={3}
                  value={newFeatures}
                  onChange={(e) => setNewFeatures(e.target.value)}
                  placeholder="e.g. Desain skema database&#10;Implementasi endpoint Auth&#10;Integrasi Payment Gateway"
                  className="bg-black/40 border border-white/10 focus:border-hud-blue rounded-lg px-3 py-2 text-xs text-white outline-none font-mono"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-mono text-hud-blue tracking-wider">GITHUB_URL (OPTIONAL)</label>
                  <input
                    type="url"
                    value={newGithubUrl}
                    onChange={(e) => setNewGithubUrl(e.target.value)}
                    placeholder="https://github.com/username/repo"
                    className="bg-black/40 border border-white/10 focus:border-hud-blue rounded-lg px-3 py-2 text-xs text-white outline-none font-mono"
                  />
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] font-mono text-hud-blue tracking-wider">LIVE_DEMO_URL (OPTIONAL)</label>
                  <input
                    type="url"
                    value={newLiveUrl}
                    onChange={(e) => setNewLiveUrl(e.target.value)}
                    placeholder="https://my-app.vercel.app"
                    className="bg-black/40 border border-white/10 focus:border-hud-blue rounded-lg px-3 py-2 text-xs text-white outline-none font-mono"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-hud-blue hover:bg-hud-blue/90 text-black font-display font-extrabold text-xs tracking-widest rounded-lg flex items-center justify-center gap-2 transition-all cursor-pointer shadow-[0_0_15px_rgba(0,240,255,0.25)] mt-2"
              >
                CREATE_PROJECT_MANIFEST
              </button>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};