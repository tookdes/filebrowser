// One observer per listing document, not one native observer per file.
const targets = new Map();
let observer;

export function watchTriageViewport(element, update) {
  if (typeof IntersectionObserver !== 'function') {
    update(true);
    return () => {};
  }
  observer ??= new IntersectionObserver(entries => {
    for (const {target, isIntersecting} of entries) {
      targets.get(target)?.(isIntersecting || target.contains(document.activeElement));
    }
  }, { rootMargin: '32px 0px' });
  targets.set(element, update);
  observer.observe(element);
  return () => {
    targets.delete(element);
    observer.unobserve(element);
    if (!targets.size) {
      observer.disconnect();
      observer = undefined;
    }
  };
}
