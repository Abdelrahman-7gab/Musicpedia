import { Component, input } from '@angular/core';

@Component({
  selector: 'app-footer',
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
  host: { '[class.raised]': 'raised()' },
})
export class Footer {
  /** Narrower with a shadow on inner pages; full width on the home page. */
  readonly raised = input(true);
}
