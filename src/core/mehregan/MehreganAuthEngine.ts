import { BaseAuthAndRbacEngine } from '../mother/BaseAuthAndRbacEngine.ts';
import type {
  BaseLivenessTargetRole,
  ICryptoProvider,
} from '../mother/BaseModuleTypes.ts';

/**
 * Child Class: MehreganAuthEngine extends BaseAuthAndRbacEngine
 * Specializes authentication, veterinary role aliases, clinic invitation roles,
 * and 3-route Active Liveness challenges (Staff, Guardian, Pet respiratory & corneal reflex).
 */
export class MehreganAuthEngine extends BaseAuthAndRbacEngine {
  constructor(cryptoProvider: ICryptoProvider, tokenSecret: string) {
    super(cryptoProvider, {
      tokenSecret,
      roleAliases: {
        doctor: 'veterinarian',
        reception: 'receptionist',
        accountant: 'cashier',
        owner: 'guardian',
      },
      privilegedTaskRoles: ['admin', 'senior_veterinarian', 'it_developer'],
      privilegedUserManagerRoles: ['admin', 'it_developer'],
      privilegedUsernames: ['dr.bayati', 'dr.amin.bayati'],
      allowedInvitationRoles: [
        'admin',
        'senior_veterinarian',
        'veterinarian',
        'receptionist',
        'groomer',
        'cashier',
        'petshop_purchasing',
        'petshop_sales',
        'owner',
        'it_developer',
      ],
    });
  }

  protected override buildChallengeForRole(targetRole: BaseLivenessTargetRole): {
    challengeType: string;
    challengePromptFa: string;
    expectedActions: string[];
    expectedDurationSec: number;
  } {
    if (targetRole === 'pet') {
      return {
        challengeType: 'pet_respiratory_motion',
        challengePromptFa:
          'کادر را به مدت ۳ ثانیه روی پوزه/سر حیوان ثابت نگه دارید (سنجش تنفس و رفلکس قرنیه)',
        expectedActions: ['respiratory_motion', 'corneal_reflex'],
        expectedDurationSec: 3,
      };
    }
    return super.buildChallengeForRole(targetRole);
  }
}
