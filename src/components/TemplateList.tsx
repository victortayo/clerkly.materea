import { Template, Specialty } from '../types';
import { TemplateCard } from './TemplateCard';
import { TemplateListView } from './TemplateListView';

interface TemplateListProps {
  templates: Template[];
  totalTemplates: number;
  onView: (template: Template) => void;
  bookmarkedIds: Set<string>;
  onToggleBookmark: (template: Template) => void;
  viewMode: 'grid' | 'list';
  setViewMode: (mode: 'grid' | 'list') => void;
  searchQuery: string;
  selectedSpecialty: Specialty | 'All';
  onClearFilters: () => void;
  showBookmarks: boolean;
}

export function TemplateList({
  templates,
  totalTemplates,
  onView,
  bookmarkedIds,
  onToggleBookmark,
  viewMode,
  setViewMode,
}: TemplateListProps) {
  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <p className="text-sm font-bold text-slate-700 dark:text-slate-300">
          Explore all templates
        </p>
        <div className="bg-slate-100 dark:bg-slate-800 p-1 rounded-xl flex items-center gap-1">
          <button
            onClick={() => setViewMode('grid')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              viewMode === 'grid'
                ? 'bg-white dark:bg-slate-700 text-indigo-950 dark:text-indigo-100 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-indigo-900 dark:hover:text-indigo-200'
            }`}
            aria-label="Grid view"
          >
            <i className="fa-solid fa-grip"></i>
            <span className="hidden lg:inline">Grid</span>
          </button>
          <button
            onClick={() => setViewMode('list')}
            className={`px-4 py-1.5 rounded-lg text-xs font-bold transition-all flex items-center gap-2 ${
              viewMode === 'list'
                ? 'bg-white dark:bg-slate-700 text-indigo-950 dark:text-indigo-100 shadow-sm'
                : 'text-slate-500 dark:text-slate-400 hover:text-indigo-900 dark:hover:text-indigo-200'
            }`}
            aria-label="List view"
          >
            <i className="fa-solid fa-list"></i>
            <span className="hidden lg:inline">List</span>
          </button>
        </div>
      </div>

      {viewMode === 'grid' ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {templates.map(template => (
            <TemplateCard 
              key={template.id}
              template={template} 
              onView={onView} 
              isBookmarked={bookmarkedIds.has(template.id)}
              onToggleBookmark={onToggleBookmark}
              viewMode={viewMode}
            />
          ))}
        </div>
      ) : (
        <TemplateListView 
          templates={templates} 
          onView={onView} 
          bookmarkedIds={bookmarkedIds}
          onToggleBookmark={onToggleBookmark}
        />
      )}
    </div>
  );
}
