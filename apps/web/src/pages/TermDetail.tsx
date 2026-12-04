import { termPath } from '../shared/term-aliases';
import { termGuides, termTitle, termSchema } from '../shared/term-seo';
import { Feedback, useFeedback } from '../components/Feedback';
import { useInitialData } from '../server/initial-data';
import React, { useState, useEffect } from 'react';
import { getShortDescription } from '../utils/textUtils';
import { TermVariations } from '../components/terms/TermVariations';
import { AlphabetNav } from '../components/terms/AlphabetNav';
import { RelatedTerms } from '../components/terms/RelatedTerms';
import { SocialShare } from '../components/SocialShare';
import { SEO } from '../components/SEO';
import { getApiUrl } from '../utils/getApiUrl';

type TermDetail = {
  id: string;
  slug: string;
  title: string;
  definition: string;
  examples?: string;
  tags: string[];
  views: number;
  created_at: string;
  updated_at: string;
  related_terms: Array<{
    id: string;
    slug: string;
    title: string;
  }>;
  links: Array<{
    id: string;
    url: string;
    platform: string;
    title?: string;
    note?: string;
    votes: number;
  }>;
};

type TermDetailProps = {
  slug: string;
};

export function TermDetail({ slug }: TermDetailProps) {
  const { feedback, notify } = useFeedback();
  const initial = useInitialData();
  const initialTerm = initial?.term?.slug === slug ? initial.term : undefined;
  const [term, setTerm] = useState<TermDetail | null>(initialTerm || null);
  const [loading, setLoading] = useState(!initialTerm);
  const [error, setError] = useState<string | null>(null);
  const [showLinkForm, setShowLinkForm] = useState(false);

  const apiUrl = getApiUrl();

  useEffect(() => {
    if (initialTerm) { setTerm(initialTerm); setLoading(false); setError(null); }
    else loadTerm();
  }, [slug]);

  const loadTerm = async () => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await fetch(`${apiUrl}/api/terms/${slug}`, {
        credentials: 'include'
      });

      if (!response.ok) {
        if (response.status === 404) {
          setError('Term not found');
        } else {
          throw new Error(`HTTP ${response.status}`);
        }
        return;
      }

      const data = await response.json();
      setTerm(data.item);
    } catch (err) {
      console.error('Failed to load term:', err);
      setError('Failed to load term');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-neutral-600">Loading term...</div>
      </div>
    );
  }

  if (error || !term) {
    return (
      <div className="min-h-screen bg-neutral-50 flex items-center justify-center">
        <div className="text-center">
          <div className="text-xl text-neutral-600 mb-2">{error || 'Term not found'}</div>
          <button 
            onClick={() => window.location.href = '/terms'}
            className="text-brand-600 hover:text-brand-700"
          >
            ← Back to Terms
          </button>
        </div>
      </div>
    );
  }

  const guide = termGuides[slug];
  return (
    <>
      <SEO 
        title={termTitle(term.title, slug)}
        description={getShortDescription(guide?.meaning || term.definition, 28)}
        keywords={`${term.title}, corporate buzzword, business jargon, ${term.tags.join(', ')}`}
        canonical={`/term/${term.slug}`}
        ogType="article"
        structuredData={termSchema(term)}
      />
      <Feedback value={feedback} />
      <div className="min-h-screen bg-neutral-50">
      <div className="max-w-6xl mx-auto py-2 sm:px-4 sm:py-6">
        <nav aria-label="Breadcrumb" className="flex flex-wrap gap-2 text-sm text-slate-600 mb-4"><a href="/" className="underline">Home</a><span aria-hidden="true">/</span><a href="/terms" className="underline">Dictionary</a><span aria-hidden="true">/</span><span aria-current="page">{term.title}</span></nav>
        {/* Header */}
        <div className="mb-6">
          {/* Alphabet Navigation */}
          <div className="mb-6">
            <AlphabetNav 
              activeLetter={term.title.charAt(0).toUpperCase()}
              onLetterClick={(letter) => {
                window.location.href = `/terms?letter=${letter}`;
              }}
            />
          </div>
          
          <div className="bg-white rounded-2xl border p-4 sm:p-6">
            <div className="mb-4">
              <h1 className="text-3xl font-bold">{term.title}</h1>
            </div>

            {guide ? <section aria-label="Meaning and usage" className="space-y-5 mb-6">
              <div><h2 className="font-semibold text-xl mb-2">What does {term.title} mean?</h2><p className="text-lg text-neutral-700">{guide.meaning}</p></div>
              <p className="text-neutral-700 leading-relaxed">{guide.context}</p>
              <div><h2 className="font-semibold mb-2">Illustrative workplace example</h2><p className="text-neutral-700">{guide.example}</p></div>
              <div><h2 className="font-semibold mb-2">How it differs from related ideas</h2><p className="text-neutral-700">{guide.distinction}</p></div>
              <div className="rounded-xl bg-brand-50 p-4"><h2 className="font-semibold mb-2">Say it in plain English</h2><p>{guide.plainPhrase}</p></div>
              <details className="rounded-lg border p-3"><summary className="cursor-pointer font-medium">Original dictionary entry</summary><p className="mt-2 text-neutral-600">{term.definition}</p></details>
              <nav aria-label="Related concepts" className="flex flex-wrap gap-3">{guide.related.map(related => <a key={related} className="capitalize underline text-brand-700" href={`/term/${related}`}>{related.replaceAll('-', ' ')}</a>)}</nav>
              <div><h2 className="font-semibold mb-2">Sources and further reading</h2><ul className="list-disc pl-5 space-y-2">{guide.sources.map(source => <li key={source.url}><a className="underline text-brand-700" href={source.url} rel="noopener noreferrer" target="_blank">{source.title}</a></li>)}</ul><p className="mt-3 text-sm text-slate-500">Expanded <time dateTime={guide.updated}>{new Date(`${guide.updated}T00:00:00Z`).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric', timeZone: 'UTC' })}</time>. Examples are illustrative, not accounts of specific companies.</p></div>
            </section> : <div className="text-lg text-neutral-700 mb-4">{term.definition}</div>}

            {term.examples && (
              <div className="mb-4">
                <h3 className="font-semibold mb-2">{guide ? 'Satirical usage' : 'Examples'}</h3>
                <div className="text-neutral-600 whitespace-pre-wrap">{term.examples.replace(/\\n/g, '\n')}</div>
              </div>
            )}

            {term.tags && term.tags.length > 0 && (
              <div className="mb-4">
                <h3 className="font-semibold mb-2">Tags</h3>
                <div className="flex flex-wrap gap-2">
                  {term.tags.map(tag => (
                    <span key={tag} className="px-3 py-1 bg-neutral-100 text-neutral-700 text-sm rounded-full">
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap gap-3 justify-between items-center">
              <div className="text-xs text-neutral-500">
                {term.views} views • Created {(() => {
                  try {
                    const date = new Date(term.created_at);
                    return isNaN(date.getTime()) ? 'Unknown date' : date.toLocaleDateString('en-US', { timeZone: 'UTC' });
                  } catch {
                    return 'Unknown date';
                  }
                })()}
              </div>
              <SocialShare 
                term={{
                  title: term.title,
                  definition: guide?.meaning || term.definition,
                  examples: term.examples,
                  slug: term.slug
                }}
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Content */}
          <div className="min-w-0 lg:col-span-2">
            {/* Term Variations */}
            <TermVariations currentSlug={term.slug} baseTerm={term.title} />
            
            {/* Related Terms */}
            <RelatedTerms currentSlug={term.slug} />
            
            {/* In the Wild Links */}
            <div className="bg-white rounded-2xl border p-4 sm:p-6 mb-6 mt-6">
              <div className="flex flex-wrap gap-3 justify-between items-center mb-4">
                <h2 className="text-xl font-semibold">🌍 In the Wild</h2>
                <button
                  onClick={() => setShowLinkForm(!showLinkForm)}
                  className="px-3 py-1 text-xs bg-brand-600 text-white rounded-full hover:bg-brand-700"
                >
                  + Add Example
                </button>
              </div>

              {showLinkForm && <LinkSubmissionForm termId={term.id} onSubmit={() => { setShowLinkForm(false); notify("Example submitted for review."); }} />}

              {(!term.links || term.links.length === 0) ? (
                <div className="text-center py-8 text-neutral-500">
                  No examples yet. Be the first to add one!
                </div>
              ) : (
                <div className="space-y-3">
                  {term.links.map(link => (
                    <div key={link.id} className="border border-neutral-200 rounded-xl p-3">
                      <div className="flex justify-between items-start">
                        <div className="min-w-0 flex-1">
                          <a 
                            href={link.url} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-brand-600 hover:text-brand-700 font-medium"
                          >
                            {link.title || link.url}
                          </a>
                          {link.note && (
                            <p className="text-sm text-neutral-600 mt-1">{link.note}</p>
                          )}
                          <div className="text-xs text-neutral-500 mt-1">
                            {link.platform} • {link.votes} votes
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Sidebar */}
          <div className="lg:col-span-1">
            {/* Related Terms */}
            {term.related_terms && term.related_terms.length > 0 && (
              <div className="bg-white rounded-2xl border p-4 sm:p-6 mb-6">
                <h3 className="font-semibold mb-4">Related Terms</h3>
                <div className="space-y-2">
                  {term.related_terms.map(relatedTerm => (
                    <button
                      key={relatedTerm.id}
                      onClick={() => window.location.href = termPath(relatedTerm.slug)}
                      className="block w-full text-left p-2 hover:bg-neutral-50 rounded-lg transition-colors"
                    >
                      <div className="font-medium text-sm">{relatedTerm.title}</div>
                      <div className="text-xs text-neutral-600">{getShortDescription(term.definition, 6)}</div>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {/* Generator Shortcuts */}
            <div className="bg-white rounded-2xl border p-4 sm:p-6">
              <h3 className="font-semibold mb-4">🤖 AI Tools</h3>
              <div className="space-y-2">
                <button
                  onClick={() => {
                    const event = new CustomEvent('professor:prefill', { detail: term.title });
                    window.dispatchEvent(event);
                  }}
                  className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors"
                >
                  🎓 Translate with Professor
                </button>
                <button
                  onClick={() => window.location.href = '/generators'}
                  className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors"
                >
                  📝 Open Writing Tools
                </button>
                <button
                  onClick={() => window.location.href = '/bingo'}
                  className="w-full px-3 py-2 text-sm border border-neutral-200 rounded-lg hover:bg-neutral-50 transition-colors"
                >
                  🎯 Play Buzzword Bingo
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
    </>
  );
}

function LinkSubmissionForm({ termId, onSubmit }: { termId: string; onSubmit: () => void }) {
  const { feedback, notify } = useFeedback();
  const [url, setUrl] = useState('');
  const [platform, setPlatform] = useState('other');
  const [title, setTitle] = useState('');
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const apiUrl = getApiUrl();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!url.trim()) return;

    setSubmitting(true);
    try {
      const response = await fetch(`${apiUrl}/api/terms/${termId}/link/submit`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: url.trim(),
          platform,
          title: title.trim() || undefined,
          note: note.trim() || undefined
        })
      });

      if (response.ok) {
        notify('Link submitted for review!');
        setUrl('');
        setTitle('');
        setNote('');
        onSubmit();
      } else {
        throw new Error('Submission failed');
      }
    } catch (error) {
      console.error('Link submission failed:', error);
      notify('Failed to submit link. Please try again.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="border border-neutral-200 rounded-xl p-4 mb-4 bg-neutral-50">
      <Feedback value={feedback} />
      <h4 className="font-medium mb-3">Add an example from the wild</h4>
      
      <div className="space-y-3">
        <div>
          <label htmlFor="example-field-1" className="block text-sm font-medium mb-1">URL *</label>
          <input id="example-field-1"
            type="url"
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            aria-label="Source link URL" placeholder="https://..."
            required
            className="w-full px-3 py-2 border border-neutral-200 rounded-lg text-sm"
          />
        </div>

        <div>
          <label htmlFor="example-field-2" className="block text-sm font-medium mb-1">Platform</label>
          <select id="example-field-2"
            value={platform}
            onChange={(e) => setPlatform(e.target.value)}
            className="w-full px-3 py-2 border border-neutral-200 rounded-lg text-sm"
          >
            <option value="other">Other</option>
            <option value="twitter">Twitter</option>
            <option value="instagram">Instagram</option>
            <option value="tiktok">TikTok</option>
            <option value="youtube">YouTube</option>
            <option value="article">Article</option>
          </select>
        </div>

        <div>
          <label htmlFor="example-field-3" className="block text-sm font-medium mb-1">Title (optional)</label>
          <input id="example-field-3"
            type="text"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Brief description..."
            maxLength={200}
            className="w-full px-3 py-2 border border-neutral-200 rounded-lg text-sm"
          />
        </div>

        <div>
          <label htmlFor="example-field-4" className="block text-sm font-medium mb-1">Note (optional)</label>
          <textarea id="example-field-4"
            value={note}
            onChange={(e) => setNote(e.target.value)}
            placeholder="Why is this a good example?"
            maxLength={500}
            rows={2}
            className="w-full px-3 py-2 border border-neutral-200 rounded-lg text-sm"
          />
        </div>

        <div className="flex gap-2">
          <button
            type="submit"
            disabled={submitting || !url.trim()}
            className="px-4 py-2 bg-brand-600 text-white text-sm rounded-lg hover:bg-brand-700 disabled:opacity-50"
          >
            {submitting ? 'Submitting...' : 'Submit Link'}
          </button>
          <button
            type="button"
            onClick={onSubmit}
            className="px-4 py-2 border border-neutral-200 text-sm rounded-lg hover:bg-neutral-50"
          >
            Cancel
          </button>
        </div>
      </div>
    </form>
  );
}
