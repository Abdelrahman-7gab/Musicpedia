import { TestBed } from '@angular/core/testing';
import { Router, provideRouter } from '@angular/router';
import { SearchHistory } from '../../core/search-history';
import { SearchBar } from './search-bar';

describe('SearchBar', () => {
  it('prefills from the last search and navigates with encoded parameters', async () => {
    TestBed.configureTestingModule({ imports: [SearchBar], providers: [provideRouter([])] });
    TestBed.inject(SearchHistory).searched({ kind: 'album', query: 'discovery' });
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate').mockResolvedValue(true);

    const fixture = TestBed.createComponent(SearchBar);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    const input = el.querySelector('input')!;
    const select = el.querySelector('select')!;
    expect(input.value).toBe('discovery');
    expect(select.value).toBe('album');
    expect(input.placeholder).toBe('search for an album');

    input.value = '  rock & roll ';
    input.dispatchEvent(new Event('input'));
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    expect(navigate).toHaveBeenCalledWith(['/search'], { queryParams: { t: 'album', q: 'rock & roll' } });
  });

  it('does not search for blank text', async () => {
    TestBed.configureTestingModule({ imports: [SearchBar], providers: [provideRouter([])] });
    const navigate = vi.spyOn(TestBed.inject(Router), 'navigate');
    const fixture = TestBed.createComponent(SearchBar);
    await fixture.whenStable();
    const el = fixture.nativeElement as HTMLElement;
    el.querySelector('input')!.value = '   ';
    el.querySelector('input')!.dispatchEvent(new Event('input'));
    el.querySelector('form')!.dispatchEvent(new Event('submit'));
    expect(navigate).not.toHaveBeenCalled();
  });
});
