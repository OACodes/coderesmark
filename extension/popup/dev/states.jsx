import Header from '../src/views/Header';
import SignInPanel from '../src/views/SignInPanel';
import SkeletonRows from '../src/views/SkeletonRows';
import Button from '../src/primitives/Button';
import { bookmarks, categories, currentTab, filterQuery, unsavableTab } from './fixtures';
import { STATE_NAMES } from './state-names';

const noop = () => {};

/**
 * Dev-only review surface (ticket #2). Production components are mounted as
 * they land; the previews below stand in for views owned by later tickets and
 * are replaced when those views exist. Nothing here ships: the popup build
 * only takes `index.html` as input, and `dev/dist` is ignored.
 */
function Frame({ state, signedIn = true, children }) {
  return (
    <div
      data-harness-state={state}
      className="flex h-[600px] w-[400px] flex-col overflow-hidden bg-paper text-ink"
    >
      <Header signedIn={signedIn} onSignOut={noop} />
      <main className="min-h-0 flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}

function RowPreview({ bookmark }) {
  return (
    <li className="border-b border-rule px-4 py-3">
      <p className="truncate font-serif text-row text-ink">{bookmark.title}</p>
      <p className="mt-0.5 flex items-center gap-1.5 text-meta text-ink-quiet">
        <span>{bookmark.host}</span>
        <span aria-hidden="true">·</span>
        <span>{bookmark.time}</span>
        <span aria-hidden="true">·</span>
        <span className="text-ink">{bookmark.category.name}</span>
      </p>
      <p className="mt-1 truncate text-summary text-ink-soft">{bookmark.summary}</p>
    </li>
  );
}

function ListPreview({ items = bookmarks }) {
  return (
    <ul aria-label="Saved bookmarks">
      {items.map((bookmark) => (
        <RowPreview key={bookmark.id} bookmark={bookmark} />
      ))}
    </ul>
  );
}

function Message({ title, body, children, centered = false, error = false, quietBody = false }) {
  const content = (
    <div className="mx-auto max-w-[280px] px-6 text-center">
      {error && (
        <span aria-hidden="true" className="mx-auto mb-2 block h-[7px] w-[7px] rounded-dot bg-clay" />
      )}
      <h1 className="font-serif text-title text-ink">{title}</h1>
      {body && (
        <p className={`mt-1.5 text-body ${quietBody ? 'text-ink-quiet' : 'text-ink-soft'}`}>
          {body}
        </p>
      )}
      {children}
    </div>
  );

  if (centered) return <div className="flex h-full items-center justify-center">{content}</div>;
  return <div className="mt-14 pb-8">{content}</div>;
}

function CardPreview({ tab, savable = true }) {
  return (
    <section className="m-4 rounded-panel border border-rule bg-raised p-3">
      <h2 className="font-serif text-card-title text-ink">{tab.title}</h2>
      <p className="mt-0.5 text-meta text-ink-quiet">{tab.host}</p>
      {savable ? (
        <div className="mt-3 flex items-center gap-2">
          <span className="flex h-8 flex-1 items-center rounded-control border border-rule bg-paper px-2 text-body text-ink-soft">
            {categories[3].name}
          </span>
          <Button variant="primary">Save</Button>
        </div>
      ) : (
        <p className="mt-3 text-meta text-ink-soft">This page can&apos;t be saved.</p>
      )}
    </section>
  );
}

const STATE_DEFINITIONS = [
  {
    name: 'loading',
    label: 'Loading',
    note: 'Real shell; SkeletonRows from ticket #1',
    render: () => (
      <Frame state="loading" signedIn={false}>
        <SkeletonRows />
      </Frame>
    ),
  },
  {
    name: 'signed-out',
    label: 'Signed out',
    note: 'Real shell; SignInPanel from ticket #1 (form lands in #3)',
    render: () => (
      <Frame state="signed-out" signedIn={false}>
        <SignInPanel />
      </Frame>
    ),
  },
  {
    name: 'empty',
    label: 'Signed in, no bookmarks',
    note: 'Preview; save card lands in #4, empty state in #6',
    render: () => (
      <Frame state="empty">
        <CardPreview tab={currentTab} />
        <Message title="Nothing saved yet." body="Save this page to start your archive." />
      </Frame>
    ),
  },
  {
    name: 'list',
    label: 'List',
    note: `Preview with ${bookmarks.length} mock bookmarks; real rows land in #6`,
    render: () => (
      <Frame state="list">
        <CardPreview tab={currentTab} />
        <ListPreview />
      </Frame>
    ),
  },
  {
    name: 'filtered-empty',
    label: 'Filtered to nothing',
    note: 'Preview; filter lands in #7',
    render: () => (
      <Frame state="filtered-empty">
        <CardPreview tab={currentTab} />
        <Message title={`No matches for "${filterQuery}".`}>
          <Button variant="quiet" className="mt-3">
            Clear filter
          </Button>
        </Message>
      </Frame>
    ),
  },
  {
    name: 'session-expired',
    label: 'Session expired',
    note: 'Preview; ErrorPanel and session model land in #3',
    render: () => (
      <Frame state="session-expired">
        <Message title="Your session ended." centered error>
          <Button variant="primary" className="mt-4">
            Sign in again
          </Button>
        </Message>
      </Frame>
    ),
  },
  {
    name: 'offline',
    label: 'Offline / API unreachable',
    note: 'Preview; ErrorPanel lands in #3',
    render: () => (
      <Frame state="offline">
        <Message
          title="Can't reach CodeResMark."
          body="Check your connection."
          centered
          error
          quietBody
        >
          <Button variant="primary" className="mt-4">
            Retry
          </Button>
        </Message>
      </Frame>
    ),
  },
  {
    name: 'unsavable',
    label: 'Unsavable page',
    note: 'Preview; control-row removal lands in #4',
    render: () => (
      <Frame state="unsavable">
        <CardPreview tab={unsavableTab} savable={false} />
        <ListPreview />
      </Frame>
    ),
  },
];

export const STATES = STATE_NAMES.map((name) => {
  const state = STATE_DEFINITIONS.find((entry) => entry.name === name);
  if (!state) throw new Error(`No renderer for harness state "${name}"`);
  return state;
});

export function StateIndex() {
  return (
    <div data-harness-state="index" className="min-h-[600px] w-[400px] bg-paper px-4 py-5 text-ink">
      <h1 className="font-serif text-title">Popup states</h1>
      <p className="mt-1 text-body text-ink-soft">
        Dev harness only. Open a state or run <code>npm run shots</code>.
      </p>
      <ul className="mt-4 divide-y divide-rule border-y border-rule">
        {STATES.map((state) => (
          <li key={state.name}>
            <a
              href={`?state=${state.name}`}
              className="block py-2.5 text-body text-ink hover:bg-raised"
            >
              {state.label}
              <span className="mt-0.5 block text-meta text-ink-quiet">{state.name}</span>
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}
