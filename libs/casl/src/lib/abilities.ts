import { AbilityBuilder, PureAbility } from '@casl/ability';
import type { Action } from './actions';
import type { Subject } from './subjects';

export type AppAbility = PureAbility<[Action, Subject]>;

export interface CaslUser {
  role: 'ADMIN' | 'USER';
  aiAccessEnabled: boolean;
}

export function defineAbilitiesFor(user: CaslUser | null): AppAbility {
  const { can, build } = new AbilityBuilder<AppAbility>(PureAbility);

  // Everyone can browse documents (public)
  can('read', 'Document');

  if (user) {
    // Authenticated users with AI access or admin role
    if (user.aiAccessEnabled || user.role === 'ADMIN') {
      can('use', 'AiChat');
    }

    // Admin-only abilities
    if (user.role === 'ADMIN') {
      can('manage', 'Document');
      can('manage', 'User');
    }
  }

  return build();
}
