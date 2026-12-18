import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  Eye,
  EyeOff,
  FileCode2,
  FileText,
  Folder,
  FolderOpen,
  Lock,
  Search,
  ShieldAlert,
  X,
} from 'lucide-react';
import { useGame } from '../../game/state';
import { getCase } from '../../data/cases';
import type { CaseFile } from '../../types';

type FolderId = CaseFile['folder'];

const FOLDERS: { id: FolderId; label: string }[] = [
  { id: 'case', label: 'Case brief' },
  { id: 'evidence', label: 'Evidence' },
  { id: 'recovered', label: 'Recovered' },
  { id: 'hidden', label: 'Hidden artifacts' },
];

const EXT_COLOR: Record<string, string> = {
  log: '#3d9bff',
  csv: '#42e2a2',
  txt: '#9fb3d1',
  json: '#ffb454',
  tmp: '#ff6174',
  dat: '#c084fc',
};

function FileIcon({ file, size = 15 }: { file: CaseFile; size?: number }) {
  if (file.hidden) return <ShieldAlert size={size} style={{ color: '#ff6174' }} />;
  if (file.ext === 'json' || file.ext === 'log') return <FileCode2 size={size} style={{ color: EXT_COLOR[file.ext] }} />;
  return <FileText size={size} style={{ color: EXT_COLOR[file.ext] ?? '#9fb3d1' }} />;
}

export default function FilesApp() {
  const { state, discoverEvidence } = useGame();
  const caseData = useMemo(() => getCase(state?.activeCaseId ?? 'case-001'), [state?.activeCaseId]);
  const [folder, setFolder] = useState<FolderId>('case');
  const [showHidden, setShowHidden] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const found = state?.discoveredEvidence[caseData.id] ?? [];

  const folderFiles = useMemo(
    () => caseData.files.filter((f) => f.folder === folder && (showHidden || (!f.hidden && f.folder !== 'hidden'))),
    [caseData.files, folder, showHidden],
  );

  const visibleFiles = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return folderFiles;
    return folderFiles.filter(
      (f) =>
        f.name.toLowerCase().includes(q) ||
        f.content.toLowerCase().includes(q) ||
        (f.note ?? '').toLowerCase().includes(q),
    );
  }, [folderFiles, query]);

  useEffect(() => {
    setSelectedId((prev) => {
      if (prev && folderFiles.some((f) => f.id === prev)) return prev;
      return folderFiles[0]?.id ?? null;
    });
  }, [folderFiles]);

  useEffect(() => {
    setSelectedId(null);
    setFolder('case');
    setQuery('');
  }, [caseData.id]);

  const selected = selectedId ? caseData.files.find((f) => f.id === selectedId) ?? null : null;

  const selectFile = (f: CaseFile) => {
    setSelectedId(f.id);
    if (f.evidenceId) discoverEvidence(caseData.id, f.evidenceId);
  };

  const countFor = (id: FolderId) =>
    caseData.files.filter((f) => f.folder === id && (showHidden || (!f.hidden && f.folder !== 'hidden'))).length;

  const hiddenTotal = caseData.files.filter((f) => f.folder === 'hidden' || f.hidden).length;
  const loggedForSelected = Boolean(selected?.evidenceId && found.includes(selected.evidenceId));

  return (
    <div className="app-col">
      <div className="app-toolbar">
        <div className="files-path mono">
          <FolderOpen size={14} /> vault / {caseData.caseNumber.toLowerCase()} /{' '}
          <strong>{folder === 'hidden' ? 'hidden' : folder}</strong>
        </div>
        <div className="toolbar-meta">
          <button
            className={`toggle-btn ${showHidden ? 'toggle-on' : ''}`}
            onClick={() => setShowHidden((v) => !v)}
            title="Hidden artifacts are recovered from unallocated storage"
          >
            {showHidden ? <Eye size={14} /> : <EyeOff size={14} />}
            Show hidden
            <span className="toggle-count">{hiddenTotal}</span>
          </button>
        </div>
      </div>
      <div className="files-layout">
        <aside className="files-tree">
          <div className="tree-section">CASE VAULT</div>
          {FOLDERS.map((f) => {
            const locked = f.id === 'hidden' && !showHidden;
            return (
              <button
                key={f.id}
                className={`tree-item ${folder === f.id ? 'tree-active' : ''} ${locked ? 'tree-locked' : ''}`}
                onClick={() => {
                  setFolder(f.id);
                  setQuery('');
                }}
                title={locked ? 'Turn on "Show hidden" to view this folder' : undefined}
              >
                {folder === f.id ? <FolderOpen size={15} /> : locked ? <Lock size={14} /> : <Folder size={15} />}
                <span className="tree-label">{f.label}</span>
                <span className="tree-count">{locked ? '—' : countFor(f.id)}</span>
              </button>
            );
          })}
          <div className="tree-note">
            <Lock size={12} /> Evidence is read-only. Opening a file with a case reference logs it to your evidence
            list.
          </div>
        </aside>

        <div className="files-main">
          {folder === 'hidden' && !showHidden ? (
            <div className="locked-panel">
              <Lock size={24} />
              <h4>Hidden folder is masked</h4>
              <p>Enable "Show hidden" in the toolbar to reveal artifacts carved from unallocated storage.</p>
              <button className="btn btn-secondary" onClick={() => setShowHidden(true)}>
                <Eye size={15} /> Show hidden artifacts
              </button>
            </div>
          ) : (
            <>
              <div className="files-search">
                <Search size={14} />
                <input
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search in ${folder}...`}
                  aria-label="Search files"
                />
                {query && (
                  <button className="icon-btn" onClick={() => setQuery('')} aria-label="Clear search">
                    <X size={13} />
                  </button>
                )}
              </div>

              <div className="files-split">
                <div className="files-list">
                  {visibleFiles.length === 0 ? (
                    <div className="empty-state">
                      <Folder size={22} />
                      <h4>No files here</h4>
                      <p>Try another folder or clear the search.</p>
                    </div>
                  ) : (
                    visibleFiles.map((f) => {
                      const logged = Boolean(f.evidenceId && found.includes(f.evidenceId));
                      return (
                        <button
                          key={f.id}
                          className={`file-row ${selectedId === f.id ? 'file-row-active' : ''} ${f.hidden ? 'file-row-hidden' : ''}`}
                          onClick={() => selectFile(f)}
                        >
                          <FileIcon file={f} />
                          <span className="file-row-main">
                            <span className="file-name mono">{f.name}</span>
                            <span className="file-meta">
                              {f.size} · {f.modified}
                            </span>
                          </span>
                          {f.evidenceId && (
                            <span className={`log-flag ${logged ? 'log-flag-on' : ''}`}>
                              <CheckCircle2 size={12} /> {logged ? 'Logged' : 'Evidence'}
                            </span>
                          )}
                        </button>
                      );
                    })
                  )}
                </div>

                <div className="file-viewer">
                  {selected ? (
                    <>
                      <div className="viewer-head">
                        <div className="viewer-title">
                          <FileIcon file={selected} size={17} />
                          <span className="mono">{selected.name}</span>
                        </div>
                        <div className="viewer-meta">
                          <span>{selected.size}</span>
                          <span>{selected.modified}</span>
                          {selected.hidden && <span className="pill pill-red">HIDDEN</span>}
                        </div>
                      </div>
                      {selected.evidenceId && (
                        <div className={`viewer-ev ${loggedForSelected ? 'viewer-ev-on' : ''}`}>
                          <CheckCircle2 size={14} />
                          {loggedForSelected
                            ? 'Evidence logged — this record counts toward your case score.'
                            : 'Open this file to log it as evidence.'}
                        </div>
                      )}
                      {selected.note && <div className="viewer-note">{selected.note}</div>}
                      <pre className="viewer-pre">{selected.content}</pre>
                    </>
                  ) : (
                    <div className="detail-empty">
                      <FileText size={22} />
                      <h4>Select a file</h4>
                      <p>Choose a file from the list to read it.</p>
                    </div>
                  )}
                </div>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
