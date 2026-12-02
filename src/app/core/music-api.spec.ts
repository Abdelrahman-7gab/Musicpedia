import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { firstValueFrom } from 'rxjs';
import { API_BASE, MusicApi } from './music-api';
import { parseId } from './loadable';

describe('MusicApi', () => {
  let api: MusicApi;
  let http: HttpTestingController;

  beforeEach(() => {
    TestBed.configureTestingModule({ providers: [provideHttpClient(), provideHttpClientTesting()] });
    api = TestBed.inject(MusicApi);
    http = TestBed.inject(HttpTestingController);
  });

  afterEach(() => http.verify());

  it('encodes search text as a parameter', async () => {
    const result = firstValueFrom(api.search('artist', 'AC/DC & friends?#'));
    const req = http.expectOne((r) => r.url === `${API_BASE}/search`);
    expect(req.request.params.get('query')).toBe('AC/DC & friends?#');
    expect(req.request.urlWithParams).toContain('query=AC/DC%20%26%20friends?%23');
    req.flush({ data: [{ id: 115, name: 'AC/DC', link: 'l', picture_medium: 'm', picture_big: 'b' }] });
    expect((await result)[0]).toMatchObject({ kind: 'artist', name: 'AC/DC' });
  });

  it('gets a lyrics token once and reuses it', async () => {
    const first = firstValueFrom(api.lyrics('Daft Punk', 'One More Time'));
    http.expectOne(`${API_BASE}/lyrics/session`).flush({ token: 'tok', expiresIn: 600 });
    const lyricsReq = http.expectOne((r) => r.url === `${API_BASE}/lyrics`);
    expect(lyricsReq.request.headers.get('Authorization')).toBe('Bearer tok');
    lyricsReq.flush('One more time');
    expect(await first).toBe('One more time');

    const second = firstValueFrom(api.lyrics('Daft Punk', 'Aerodynamic'));
    http.expectNone(`${API_BASE}/lyrics/session`);
    http.expectOne((r) => r.url === `${API_BASE}/lyrics`).flush('…');
    await second;
  });
});

describe('parseId', () => {
  it('accepts positive integers only', () => {
    expect(parseId('3135556')).toBe(3135556);
    for (const bad of [undefined, '', '0', '-1', '1.5', 'abc', '1/../user', '1e5']) {
      expect(parseId(bad)).toBeNull();
    }
  });
});

