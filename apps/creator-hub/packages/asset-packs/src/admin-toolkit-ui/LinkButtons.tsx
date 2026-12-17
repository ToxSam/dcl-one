import type { IEngine } from '@dcl/ecs';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import ReactEcs, { UiEntity } from '@dcl/react-ecs';
import { openExternalUrl } from '~system/RestrictedActions';
import { getComponents } from '../definitions';
import { PillButton } from './Controls';
import type { State } from './types';

// Player-facing row of admin-defined link buttons, pinned top-center — the
// mobile-safe "green zone" (see the safe-area note in index.tsx). Renders
// alongside TextAnnouncements as an always-mounted overlay.
export function LinkButtons({ engine, state }: { engine: IEngine; state: State }) {
  const { LinkButtons } = getComponents(engine);
  const links = (LinkButtons.getOrNull(state.adminToolkitUiEntity)?.links ?? []).filter(
    link => !link.hidden,
  );

  if (links.length === 0) return null;

  return (
    <UiEntity
      uiTransform={{
        positionType: 'absolute',
        position: { top: 16 },
        width: '100%',
        flexDirection: 'row',
        justifyContent: 'center',
        flexWrap: 'wrap',
      }}
    >
      {links.map(link => (
        <PillButton
          key={link.id}
          id={`link_button_${link.id}`}
          label={link.name}
          variant="filled"
          fontSize={18}
          uiTransform={{
            height: 56,
            padding: { left: 24, right: 24 },
            margin: { left: 8, right: 8, bottom: 8 },
          }}
          onClick={() => void openExternalUrl({ url: link.url })}
        />
      ))}
    </UiEntity>
  );
}
