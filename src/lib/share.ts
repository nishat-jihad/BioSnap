export type ShareLink = { title: string; subtitle: string; url: string };
export type Share = { id: string; owner: string; title: string; links: ShareLink[] };

// Only web addresses become clickable, so nobody can share a script link
export const isWebUrl = (url: string) => /^https?:\/\//i.test(url);
export const shareUrl = (id: string) => `${window.location.origin}/s/${id}`;

export const goTo = (to: string) => {
  window.history.pushState(null, '', to);
  window.dispatchEvent(new PopStateEvent('popstate'));
  window.scrollTo(0, 0);
};
