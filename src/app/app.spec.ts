import { Component } from '@angular/core';
import { TestBed } from '@angular/core/testing';
import { provideRouter } from '@angular/router';
import { RouterTestingHarness } from '@angular/router/testing';
import { App } from './app';

@Component({ template: '' })
class Blank {}

describe('App', () => {
  it('hides the navbar on the home page only', async () => {
    TestBed.configureTestingModule({
      imports: [App],
      providers: [provideRouter([{ path: '', component: Blank }, { path: 'search', component: Blank }])],
    });
    const harness = await RouterTestingHarness.create();
    const fixture = TestBed.createComponent(App);

    await harness.navigateByUrl('/');
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('app-navbar')).toBeNull();

    await harness.navigateByUrl('/search?q=x');
    await fixture.whenStable();
    expect(fixture.nativeElement.querySelector('app-navbar')).not.toBeNull();
  });
});
