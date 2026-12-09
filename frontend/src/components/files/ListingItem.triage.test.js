import { describe, expect, it, vi } from 'vitest';
import ListingItem from './ListingItem.vue';

describe('delegated triage controls', () => {
  for (const action of ['keep', 'reject']) {
    it('routes a nested icon click to ' + action + ' without navigating', () => {
      const row = document.createElement('div');
      row.innerHTML = '<div class="triage-controls"><button data-triage-action="' + action + '"><i></i></button></div>';
      const event = { target: row.querySelector('i'), preventDefault: vi.fn(), stopPropagation: vi.fn() };
      const vm = { triageEnabled: true, $emit: vi.fn(), open: vi.fn() };
      ListingItem.methods.click.call(vm, event);
      expect(vm.$emit).toHaveBeenCalledWith('triage', action);
      expect(event.preventDefault).toHaveBeenCalledOnce();
      expect(event.stopPropagation).toHaveBeenCalledOnce();
      expect(vm.open).not.toHaveBeenCalled();
    });
  }
});

import { watchTriageViewport } from './triage-viewport';
it('uses a shared observer and removes offscreen controls without hiding a focused button', () => {
  const observer = { observe: vi.fn(), unobserve: vi.fn(), disconnect: vi.fn() };
  let sample;
  const construct = vi.fn();
  vi.stubGlobal('IntersectionObserver', class { constructor(callback) { construct(); sample = callback; return observer; } });
  const one = document.createElement('div'); const two = document.createElement('div');
  const button = document.createElement('button'); one.append(button); document.body.append(one,two);
  const first = vi.fn(); const second = vi.fn();
  try {
    const stopOne = watchTriageViewport(one, first); const stopTwo = watchTriageViewport(two, second);
    expect(construct).toHaveBeenCalledOnce(); expect(observer.observe).toHaveBeenCalledTimes(2);
    sample([{target: one, isIntersecting: true}, {target: two, isIntersecting: false}]);
    expect(first).toHaveBeenLastCalledWith(true); expect(second).toHaveBeenLastCalledWith(false);
    button.focus(); sample([{target: one, isIntersecting: false}]); expect(first).toHaveBeenLastCalledWith(true);
    stopOne(); stopTwo(); expect(observer.unobserve).toHaveBeenCalledTimes(2);
    expect(observer.disconnect).toHaveBeenCalledOnce();
  } finally { one.remove(); two.remove(); vi.unstubAllGlobals(); }
});
