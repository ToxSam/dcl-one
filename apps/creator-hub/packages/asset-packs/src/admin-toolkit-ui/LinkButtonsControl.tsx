import { type IEngine } from '@dcl/ecs';
// eslint-disable-next-line @typescript-eslint/no-unused-vars
import ReactEcs, { Label, UiEntity, Input } from '@dcl/react-ecs';
import { getComponents, type LinkButton } from '../definitions';
import { type State } from './types';
import { COLORS, RADIUS, SPACING, TYPE } from './theme';
import { PillButton, ActionLink } from './Controls';
import { Icon } from './Primitives';
import { getAdminMessageBus } from './admin-message-bus';
import { setLinkDraftName, setLinkDraftUrl, startEditLink, cancelEditLink } from './actions';

const MAX_NAME_LENGTH = 24;

function isValidUrl(value: string) {
  return /^https?:\/\/.+/i.test(value.trim());
}

export function LinkButtonsControl({ engine, state }: { engine: IEngine; state: State }) {
  const { LinkButtons } = getComponents(engine);
  const links = LinkButtons.getOrNull(state.adminToolkitUiEntity)?.links ?? [];
  const { draftName, draftUrl, editingId } = state.linkButtonsControl;

  const nameValid = draftName.trim().length > 0;
  const urlValid = isValidUrl(draftUrl);
  const canSubmit = nameValid && urlValid;

  const handleSubmit = () => {
    if (!canSubmit) return;
    const existing = editingId ? links.find(l => l.id === editingId) : undefined;
    const button: LinkButton = {
      id: editingId ?? `${Date.now()}`,
      name: draftName.trim().slice(0, MAX_NAME_LENGTH),
      url: draftUrl.trim(),
      hidden: existing?.hidden ?? false,
    };
    getAdminMessageBus().emitSetLinkButton(button);
    cancelEditLink();
  };

  return (
    <UiEntity uiTransform={{ flexDirection: 'column', width: '100%', padding: SPACING.xxl }}>
      <Label
        value="<b>Link buttons</b>"
        fontSize={TYPE.title}
        color={COLORS.textPrimary}
        uiTransform={{ margin: { bottom: SPACING.xl } }}
      />

      <UiEntity
        uiTransform={{
          width: '100%',
          flexDirection: 'row',
          justifyContent: 'space-between',
          margin: { bottom: SPACING.sm },
        }}
      >
        <Label
          value="Name"
          fontSize={TYPE.label}
          color={COLORS.textSecondary}
        />
        <Label
          value={`${draftName.length} / ${MAX_NAME_LENGTH}`}
          fontSize={TYPE.label}
          color={COLORS.textSecondary}
        />
      </UiEntity>
      <Input
        value={draftName}
        onChange={value => setLinkDraftName(value)}
        fontSize={TYPE.body}
        placeholder="e.g. Slido"
        placeholderColor={COLORS.inputPlaceholder}
        color={COLORS.inputText}
        uiBackground={{ color: COLORS.inputBackground }}
        uiTransform={{
          width: '100%',
          height: 40,
          borderRadius: RADIUS.md,
          borderWidth: 1,
          borderColor: COLORS.inputBorder,
          margin: { bottom: SPACING.md },
        }}
      />

      <Label
        value="URL"
        fontSize={TYPE.label}
        color={COLORS.textSecondary}
        uiTransform={{ margin: { bottom: SPACING.sm } }}
      />
      <Input
        value={draftUrl}
        onChange={value => setLinkDraftUrl(value)}
        fontSize={TYPE.body}
        placeholder="https://…"
        placeholderColor={COLORS.inputPlaceholder}
        color={COLORS.inputText}
        uiBackground={{ color: COLORS.inputBackground }}
        uiTransform={{
          width: '100%',
          height: 40,
          borderRadius: RADIUS.md,
          borderWidth: 1,
          borderColor: draftUrl.length > 0 && !urlValid ? COLORS.danger : COLORS.inputBorder,
          margin: { bottom: SPACING.xl },
        }}
      />

      <UiEntity
        uiTransform={{
          width: '100%',
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'space-between',
        }}
      >
        {editingId ? (
          <ActionLink
            label="Cancel"
            iconName="chevron"
            color={COLORS.textSecondary}
            onClick={() => cancelEditLink()}
          />
        ) : (
          <UiEntity uiTransform={{ width: 1 }} />
        )}
        <PillButton
          id="link_buttons_control_submit"
          label={editingId ? 'Save' : 'Add'}
          iconName={editingId ? undefined : 'plus'}
          variant="filled"
          disabled={!canSubmit}
          onClick={handleSubmit}
        />
      </UiEntity>

      {links.length > 0 && (
        <UiEntity
          uiTransform={{
            width: '100%',
            flexDirection: 'column',
            margin: { top: SPACING.xxl },
          }}
        >
          {links.map(link => (
            <LinkRow
              key={link.id}
              link={link}
              active={editingId === link.id}
            />
          ))}
        </UiEntity>
      )}
    </UiEntity>
  );
}

function LinkRow({ link, active }: { key?: string; link: LinkButton; active: boolean }) {
  return (
    <UiEntity
      uiTransform={{
        width: '100%',
        flexDirection: 'row',
        alignItems: 'center',
        borderRadius: RADIUS.md,
        borderWidth: active ? 1 : 0,
        borderColor: COLORS.primary,
        padding: { left: SPACING.md, right: SPACING.md, top: SPACING.sm, bottom: SPACING.sm },
        margin: { bottom: SPACING.sm },
      }}
      uiBackground={{ color: COLORS.surface }}
    >
      <UiEntity
        uiTransform={{ flexGrow: 1, flexBasis: 0, flexDirection: 'column' }}
        onMouseDown={() => startEditLink(link.id, link.name, link.url)}
      >
        <Label
          value={link.name}
          fontSize={TYPE.body}
          color={link.hidden ? COLORS.textSecondary : COLORS.textPrimary}
        />
        <Label
          value={link.url}
          fontSize={TYPE.small}
          color={COLORS.textSecondary}
        />
      </UiEntity>
      <UiEntity
        uiTransform={{ width: 28, height: 28, alignItems: 'center', justifyContent: 'center' }}
        uiBackground={{ color: COLORS.transparent }}
        onMouseDown={() =>
          getAdminMessageBus().emitSetLinkButton({ ...link, hidden: !link.hidden })
        }
      >
        <Icon
          name={link.hidden ? 'eyeoff' : 'eye'}
          size={16}
          color={COLORS.textSecondary}
        />
      </UiEntity>
      <UiEntity
        uiTransform={{
          width: 28,
          height: 28,
          alignItems: 'center',
          justifyContent: 'center',
          margin: { left: SPACING.xs },
        }}
        uiBackground={{ color: COLORS.transparent }}
        onMouseDown={() => getAdminMessageBus().emitRemoveLinkButton(link.id)}
      >
        <Icon
          name="trash"
          size={16}
          color={COLORS.danger}
        />
      </UiEntity>
    </UiEntity>
  );
}
