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
