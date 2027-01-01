import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowDown, ArrowLeft, ArrowUp, ChevronDown, ChevronUp, Copy, Download,
  Eye, EyeOff, HelpCircle, Pencil, Plus, RotateCcw, Save, Star, Trash2, Upload, X,
} from 'lucide-react';
import { StudioImage } from '../components/StudioImage';
import { useToast } from '../components/Toast';
import { BlockCategory, BlockType, ContentBlock, PortfolioData, SiteConfig } from '../types';
import {
  clearLocalDraft, fetchLiveContent, isValidPortfolioData,
  loadPortfolioContent, saveLocalDraft,
} from '../utils/storage';

type StringSiteField = Exclude<keyof SiteConfig, 'maintenanceMode'>;

const EMPTY_BLOCK = (): ContentBlock => ({
  id: `blk-${Date.now()}`,
  type: 'project',
  visible: true,
  featured: false,
  title: '',
  category: 'Custom Prints',
  shortDescription: '',
  fullDescription: '',
  imageUrl: './images/placeholder.jpg',
  tags: [],
  externalLink: '',
  date: new Date().toISOString().slice(0, 7),
});

export const Admin: React.FC = () => {
  const { notify } = useToast();
  const [data, setData] = useState<PortfolioData | null>(null);
  const [isDraft, setIsDraft] = useState(false);
  const [tab, setTab] = useState<'blocks' | 'settings'>('blocks');
  const [helpOpen, setHelpOpen] = useState(false);

  const [editing, setEditing] = useState<ContentBlock | null>(null);
  const [tagsText, setTagsText] = useState('');
  const [confirmDelete, setConfirmDelete] = useState<ContentBlock | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    loadPortfolioContent().then(({ data: loaded, isDraft: draft }) => {
      setData(loaded);
      setIsDraft(draft);
    });
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        setEditing(null);
        setConfirmDelete(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const commit = (next: PortfolioData, msg?: string) => {
    setData(next);
    saveLocalDraft(next);
    setIsDraft(true);
    if (msg) notify(msg);
  };

  const openEditor = (block?: ContentBlock) => {
    const target = block ? { ...block } : EMPTY_BLOCK();
    setEditing(target);
    setTagsText(target.tags.join(', '));
  };

  const saveBlock = (e: React.FormEvent) => {
    e.preventDefault();
    if (!data || !editing || !editing.title.trim()) {
      notify('Please enter a block title.', 'error');
      return;
    }
    const cleanBlock: ContentBlock = {
      ...editing,
      tags: tagsText
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };
    const exists = data.blocks.some((b) => b.id === cleanBlock.id);
    const nextBlocks = exists
      ? data.blocks.map((b) => (b.id === cleanBlock.id ? cleanBlock : b))
      : [cleanBlock, ...data.blocks];
    commit({ ...data, blocks: nextBlocks }, exists ? 'Block updated in local draft.' : 'New block added.');
    setEditing(null);
  };

  const moveBlock = (idx: number, dir: -1 | 1) => {
    if (!data) return;
    const target = idx + dir;
    if (target < 0 || target >= data.blocks.length) return;
    const next = [...data.blocks];
    [next[idx], next[target]] = [next[target], next[idx]];
    commit({ ...data, blocks: next });
  };

  const exportJson = () => {
    if (!data) return;
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'content.json';
    a.click();
    URL.revokeObjectURL(url);
    notify('Exported content.json — upload to public/content.json on GitHub.');
  };

  const copyJson = async () => {
    if (!data) return;
    try {
      await navigator.clipboard.writeText(JSON.stringify(data, null, 2));
      notify('JSON copied to clipboard!');
    } catch {
      notify('Clipboard permission blocked.', 'error');
    }
  };

  const importJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result));
        if (!isValidPortfolioData(parsed)) {
          notify('Invalid content.json schema.', 'error');
          return;
        }
        commit(parsed, 'Imported content.json into local drafts.');
      } catch {
        notify('Invalid JSON file.', 'error');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const resetDrafts = async () => {
    clearLocalDraft();
    const live = await fetchLiveContent();
    setData(live);
    setIsDraft(false);
    notify('Cleared local drafts & reloaded live content.json.');
  };

  const updateSiteField = (field: StringSiteField, val: string) => {
    if (!data) return;
    setData({ ...data, siteConfig: { ...data.siteConfig, [field]: val } });
  };

  if (!data) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0B0B0F] text-sm text-[#A1A1AA]">
        Loading Studio Manager...
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-[#F4F4F6] pb-16">
      {/* Status Banner */}
      <div className="sticky top-0 z-40 border-b border-[#262630] bg-[#14141A]/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
                isDraft
                  ? 'bg-accent/15 text-accent border border-accent/40'
                  : 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/30'
              }`}
            >
              <span className={`h-2 w-2 rounded-full ${isDraft ? 'bg-accent' : 'bg-emerald-400'}`} />
              {isDraft ? 'Local Unsaved Drafts (localStorage)' : 'Live content.json'}
            </span>
            <h1 className="text-sm font-bold text-[#F4F4F6] sm:text-base">Designify Block Manager</h1>
          </div>

          <Link
            to="/"
            className="inline-flex items-center gap-1.5 rounded-lg border border-[#262630] bg-[#1A1A22] px-3.5 py-1.5 text-xs font-semibold text-[#F4F4F6] transition hover:border-accent"
          >
            <ArrowLeft className="h-3.5 w-3.5" /> Back to Live Site
          </Link>
        </div>
      </div>

      <div className="mx-auto max-w-6xl space-y-6 px-4 pt-6 sm:px-6">
        {/* GitHub Pages Sync & Backup Toolbar */}
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#262630] bg-[#14141A] p-4">
          <div className="flex flex-wrap gap-2">
            <button
              onClick={exportJson}
              className="inline-flex items-center gap-2 rounded-lg bg-accent px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-accent-hover"
            >
              <Download className="h-3.5 w-3.5" /> Export content.json
            </button>
            <button
              onClick={copyJson}
              className="inline-flex items-center gap-2 rounded-lg border border-[#262630] bg-[#1A1A22] px-3.5 py-2 text-xs font-semibold transition hover:border-[#3F3F50]"
            >
              <Copy className="h-3.5 w-3.5" /> Copy JSON to Clipboard
            </button>
            <button
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg border border-[#262630] bg-[#1A1A22] px-3.5 py-2 text-xs font-semibold transition hover:border-[#3F3F50]"
            >
              <Upload className="h-3.5 w-3.5" /> Import content.json
            </button>
            <input ref={fileInputRef} type="file" accept=".json" onChange={importJson} className="hidden" />
          </div>

          <button
            onClick={resetDrafts}
            className="inline-flex items-center gap-1.5 rounded-lg border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-semibold text-red-300 transition hover:bg-red-500/20"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Reset Local Drafts
          </button>
        </div>

        {/* Built-in 3-Step GitHub Pages Help Accordion */}
        <div className="rounded-2xl border border-[#262630] bg-[#14141A]">
          <button
            onClick={() => setHelpOpen((o) => !o)}
            className="flex w-full items-center justify-between px-5 py-3.5 text-left text-xs font-semibold text-[#A1A1AA] hover:text-[#F4F4F6]"
          >
            <span className="flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-accent" />
              How to Publish Updates to GitHub Pages (3-Step Cheat Sheet)
            </span>
            {helpOpen ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
          </button>
          {helpOpen && (
            <ol className="space-y-1.5 border-t border-[#262630] px-5 py-4 text-xs text-[#A1A1AA] list-decimal list-inside">
              <li>
                Upload new images to <code className="text-accent">public/images/</code> in your GitHub repository.
              </li>
              <li>
                Reference them in any block below as <code className="text-accent">./images/filename.jpg</code>.
              </li>
              <li>
                Click <strong className="text-[#F4F4F6]">Export content.json</strong> and replace{' '}
                <code className="text-accent">public/content.json</code> in GitHub — GitHub Actions rebuilds automatically.
              </li>
            </ol>
          )}
        </div>

        {/* Tabs */}
        <div className="flex items-center justify-between border-b border-[#262630] pb-3">
          <div className="flex gap-2">
            <button
              onClick={() => setTab('blocks')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                tab === 'blocks' ? 'bg-accent text-white' : 'bg-[#14141A] text-[#A1A1AA] hover:text-white'
              }`}
            >
              Blocks Manager ({data.blocks.length})
            </button>
            <button
              onClick={() => setTab('settings')}
              className={`rounded-lg px-4 py-2 text-xs font-semibold transition ${
                tab === 'settings' ? 'bg-accent text-white' : 'bg-[#14141A] text-[#A1A1AA] hover:text-white'
              }`}
            >
              Global Site Settings
            </button>
          </div>

          {tab === 'blocks' && (
            <button
              onClick={() => openEditor()}
              className="inline-flex items-center gap-1.5 rounded-lg bg-accent px-4 py-2 text-xs font-semibold text-white transition hover:bg-accent-hover"
            >
              <Plus className="h-4 w-4" /> Add New Block
            </button>
          )}
        </div>

        {/* Blocks Tab */}
        {tab === 'blocks' ? (
          <div className="space-y-3">
            {data.blocks.map((b, idx) => (
              <div
                key={b.id}
                className="flex flex-col gap-4 rounded-xl border border-[#262630] bg-[#14141A] p-4 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="flex items-center gap-4">
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded-lg border border-[#262630] bg-[#0B0B0F]">
                    <StudioImage src={b.imageUrl} alt={b.title} category={b.category} className="h-full w-full object-cover" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded bg-[#1A1A22] px-2 py-0.5 text-[11px] font-medium text-accent">
                        {b.category}
                      </span>
                      <span className="rounded bg-[#0B0B0F] px-2 py-0.5 text-[11px] text-[#71717A]">{b.type}</span>
                      {!b.visible && (
                        <span className="rounded bg-red-500/10 px-2 py-0.5 text-[11px] text-red-400">Hidden</span>
                      )}
                    </div>
                    <h3 className="mt-1 text-sm font-bold text-[#F4F4F6]">{b.title}</h3>
                    <p className="text-xs text-[#71717A] line-clamp-1">{b.shortDescription}</p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-1.5">
                  <button
                    onClick={() =>
                      commit(
                        { ...data, blocks: data.blocks.map((x) => (x.id === b.id ? { ...x, visible: !x.visible } : x)) },
                        b.visible ? 'Block hidden.' : 'Block set to visible.'
                      )
                    }
                    title="Toggle visibility"
                    className="rounded-lg border border-[#262630] p-2 text-[#A1A1AA] hover:border-[#3F3F50] hover:text-white"
                  >
                    {b.visible ? <Eye className="h-4 w-4 text-emerald-400" /> : <EyeOff className="h-4 w-4" />}
                  </button>
                  <button
                    onClick={() =>
                      commit(
                        { ...data, blocks: data.blocks.map((x) => (x.id === b.id ? { ...x, featured: !x.featured } : x)) },
                        b.featured ? 'Removed featured badge.' : 'Marked as featured!'
                      )
                    }
                    title="Toggle featured"
                    className="rounded-lg border border-[#262630] p-2 text-[#A1A1AA] hover:border-[#3F3F50]"
                  >
                    <Star className={`h-4 w-4 ${b.featured ? 'fill-accent text-accent' : ''}`} />
                  </button>
                  <button
                    onClick={() => moveBlock(idx, -1)}
                    disabled={idx === 0}
                    title="Move Up"
                    className="rounded-lg border border-[#262630] p-2 text-[#A1A1AA] hover:border-[#3F3F50] disabled:opacity-30"
                  >
                    <ArrowUp className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => moveBlock(idx, 1)}
                    disabled={idx === data.blocks.length - 1}
                    title="Move Down"
                    className="rounded-lg border border-[#262630] p-2 text-[#A1A1AA] hover:border-[#3F3F50] disabled:opacity-30"
                  >
                    <ArrowDown className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => openEditor(b)}
                    title="Edit"
                    className="rounded-lg border border-[#262630] p-2 text-[#A1A1AA] hover:border-accent hover:text-accent"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setConfirmDelete(b)}
                    title="Delete"
                    className="rounded-lg border border-[#262630] p-2 text-[#A1A1AA] hover:border-red-500/50 hover:text-red-400"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* Global Site Settings Tab */
          <form
            onSubmit={(e) => {
              e.preventDefault();
              commit(data, 'Site settings saved to local draft.');
            }}
            className="grid gap-4 rounded-2xl border border-[#262630] bg-[#14141A] p-6 sm:grid-cols-2"
          >
            {(
              [
                ['brandName', 'Brand Name'],
                ['tagline', 'Tagline'],
                ['heroTitle', 'Hero Title'],
                ['email', 'Contact Email'],
                ['instagramUrl', 'Instagram URL'],
                ['facebookUrl', 'Facebook URL'],
                ['whatsappNumber', 'WhatsApp Number (e.g. 9639xxxxxxx)'],
              ] as [StringSiteField, string][]
            ).map(([key, label]) => (
              <div key={key}>
                <label className="mb-1.5 block text-xs font-semibold text-[#A1A1AA]">{label}</label>
                <input
                  type="text"
                  value={data.siteConfig[key]}
                  onChange={(e) => updateSiteField(key, e.target.value)}
                  className="w-full rounded-lg border border-[#262630] bg-[#1A1A22] px-3 py-2 text-sm text-[#F4F4F6] focus:border-accent focus:outline-none"
                />
              </div>
            ))}

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#A1A1AA]">Hero Subtitle</label>
              <textarea
                rows={2}
                value={data.siteConfig.heroSubtitle}
                onChange={(e) => updateSiteField('heroSubtitle', e.target.value)}
                className="w-full rounded-lg border border-[#262630] bg-[#1A1A22] px-3 py-2 text-sm text-[#F4F4F6] focus:border-accent focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-semibold text-[#A1A1AA]">About Bio</label>
              <textarea
                rows={3}
                value={data.siteConfig.aboutText}
                onChange={(e) => updateSiteField('aboutText', e.target.value)}
                className="w-full rounded-lg border border-[#262630] bg-[#1A1A22] px-3 py-2 text-sm text-[#F4F4F6] focus:border-accent focus:outline-none"
              />
            </div>

            <div className="sm:col-span-2 rounded-xl border border-[#262630] bg-[#1A1A22] p-4">
              <label className="flex cursor-pointer items-center gap-3 text-sm font-semibold text-[#F4F4F6]">
                <input
                  type="checkbox"
                  checked={Boolean(data.siteConfig.maintenanceMode)}
                  onChange={(e) =>
                    setData({
                      ...data,
                      siteConfig: { ...data.siteConfig, maintenanceMode: e.target.checked },
                    })
                  }
                  className="h-4 w-4 accent-[#F9691E]"
                />
                Maintenance Mode (Show &quot;Under Development&quot; screen on public site)
              </label>
              <p className="mt-1 pl-7 text-xs text-[#71717A]">
                You can still edit and preview everything here at /#/admin. Uncheck and export content.json when ready to launch.
              </p>
            </div>

            <div className="sm:col-span-2 pt-2">
              <button
                type="submit"
                className="inline-flex items-center gap-2 rounded-lg bg-accent px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-accent-hover"
              >
                <Save className="h-4 w-4" /> Save Site Settings
              </button>
            </div>
          </form>
        )}
      </div>

      {/* Add / Edit Block Drawer Modal */}
      {editing && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm"
          onClick={() => setEditing(null)}
        >
          <form
            onSubmit={saveBlock}
            onClick={(e) => e.stopPropagation()}
            className="flex h-full w-full max-w-lg flex-col border-l border-[#262630] bg-[#1A1A22] shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-[#262630] px-5 py-4">
              <h2 className="text-base font-bold">{editing.title ? 'Edit Block' : 'Add New Block'}</h2>
              <button type="button" onClick={() => setEditing(null)} className="text-[#71717A] hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="flex-1 space-y-4 overflow-y-auto p-5 text-sm">
              <div>
                <label className="mb-1 block text-xs font-semibold text-[#A1A1AA]">Title *</label>
                <input
                  required
                  value={editing.title}
                  onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                  className="w-full rounded-lg border border-[#262630] bg-[#14141A] px-3 py-2 focus:border-accent focus:outline-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#A1A1AA]">Block Type</label>
                  <select
                    value={editing.type}
                    onChange={(e) => setEditing({ ...editing, type: e.target.value as BlockType })}
                    className="w-full rounded-lg border border-[#262630] bg-[#14141A] px-3 py-2 focus:border-accent focus:outline-none"
                  >
                    <option value="project">project</option>
                    <option value="service">service</option>
                    <option value="text_section">text_section</option>
                  </select>
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#A1A1AA]">Category</label>
                  <select
                    value={editing.category}
                    onChange={(e) => setEditing({ ...editing, category: e.target.value as BlockCategory })}
                    className="w-full rounded-lg border border-[#262630] bg-[#14141A] px-3 py-2 focus:border-accent focus:outline-none"
                  >
                    <option value="Graphic Design">Graphic Design</option>
                    <option value="Custom Prints">Custom Prints</option>
                    <option value="3D Modeling">3D Modeling</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#A1A1AA]">Short Description</label>
                <input
                  value={editing.shortDescription}
                  onChange={(e) => setEditing({ ...editing, shortDescription: e.target.value })}
                  className="w-full rounded-lg border border-[#262630] bg-[#14141A] px-3 py-2 focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#A1A1AA]">Full Description</label>
                <textarea
                  rows={4}
                  value={editing.fullDescription}
                  onChange={(e) => setEditing({ ...editing, fullDescription: e.target.value })}
                  className="w-full rounded-lg border border-[#262630] bg-[#14141A] px-3 py-2 focus:border-accent focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#A1A1AA]">
                  Image Path / URL (e.g., ./images/mug-design.jpg)
                </label>
                <input
                  value={editing.imageUrl}
                  onChange={(e) => setEditing({ ...editing, imageUrl: e.target.value })}
                  className="w-full rounded-lg border border-[#262630] bg-[#14141A] px-3 py-2 focus:border-accent focus:outline-none"
                />
                <div className="mt-2 aspect-[16/9] w-full overflow-hidden rounded-lg border border-[#262630] bg-[#0B0B0F]">
                  <StudioImage
                    src={editing.imageUrl}
                    alt={editing.title || 'Preview'}
                    category={editing.category}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#A1A1AA]">Tags (comma-separated)</label>
                  <input
                    value={tagsText}
                    onChange={(e) => setTagsText(e.target.value)}
                    placeholder="Mug Print, Vector"
                    className="w-full rounded-lg border border-[#262630] bg-[#14141A] px-3 py-2 focus:border-accent focus:outline-none"
                  />
                </div>
                <div>
                  <label className="mb-1 block text-xs font-semibold text-[#A1A1AA]">Date</label>
                  <input
                    value={editing.date}
                    onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                    placeholder="2027-01"
                    className="w-full rounded-lg border border-[#262630] bg-[#14141A] px-3 py-2 focus:border-accent focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="mb-1 block text-xs font-semibold text-[#A1A1AA]">External Link (optional)</label>
                <input
                  value={editing.externalLink}
                  onChange={(e) => setEditing({ ...editing, externalLink: e.target.value })}
                  placeholder="https://..."
                  className="w-full rounded-lg border border-[#262630] bg-[#14141A] px-3 py-2 focus:border-accent focus:outline-none"
                />
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={editing.featured}
                    onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                    className="accent-[#F9691E]"
                  />
                  Featured Highlight
                </label>
                <label className="flex items-center gap-2 text-xs font-medium">
                  <input
                    type="checkbox"
                    checked={editing.visible}
                    onChange={(e) => setEditing({ ...editing, visible: e.target.checked })}
                    className="accent-[#F9691E]"
                  />
                  Visible on Portfolio
                </label>
              </div>
            </div>

            <div className="flex justify-end gap-2 border-t border-[#262630] px-5 py-4">
              <button
                type="button"
                onClick={() => setEditing(null)}
                className="rounded-lg border border-[#262630] px-4 py-2 text-xs font-semibold text-[#A1A1AA]"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-lg bg-accent px-5 py-2 text-xs font-semibold text-white hover:bg-accent-hover"
              >
                Save Block
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {confirmDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
          onClick={() => setConfirmDelete(null)}
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-[#262630] bg-[#1A1A22] p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <h3 className="text-base font-bold text-[#F4F4F6]">Delete Block?</h3>
            <p className="mt-2 text-xs text-[#A1A1AA]">
              Are you sure you want to delete <strong className="text-white">{confirmDelete.title}</strong>?
            </p>
            <div className="mt-5 flex justify-end gap-2">
              <button
                onClick={() => setConfirmDelete(null)}
                className="rounded-lg border border-[#262630] px-4 py-2 text-xs font-semibold text-[#A1A1AA]"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  commit(
                    { ...data, blocks: data.blocks.filter((x) => x.id !== confirmDelete.id) },
                    'Block deleted from local draft.'
                  );
                  setConfirmDelete(null);
                }}
                className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white hover:bg-red-500"
              >
                Delete
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
