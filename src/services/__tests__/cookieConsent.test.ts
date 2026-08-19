import { describe, it, expect } from 'vitest';
import {
  isDeclineButtonText,
  isDeclineButtonAttribute,
  isManageOptionsButtonText,
  isSavePreferencesButtonText,
  KNOWN_DECLINE_SELECTORS,
} from '../cookieConsentMatcher.ts';

describe('cookieConsentMatcher', () => {
  describe('isDeclineButtonText', () => {
    it('matches common English decline/reject buttons', () => {
      expect(isDeclineButtonText('Decline optional cookies')).toBe(true);
      expect(isDeclineButtonText('Decline optional')).toBe(true);
      expect(isDeclineButtonText('Reject all')).toBe(true);
      expect(isDeclineButtonText('Reject All Cookies')).toBe(true);
      expect(isDeclineButtonText('Reject')).toBe(true);
      expect(isDeclineButtonText('Decline')).toBe(true);
      expect(isDeclineButtonText('Only necessary cookies')).toBe(true);
      expect(isDeclineButtonText('Essential only')).toBe(true);
      expect(isDeclineButtonText('Reject non-essential')).toBe(true);
      expect(isDeclineButtonText('Deny all')).toBe(true);
      expect(isDeclineButtonText('Continue without accepting')).toBe(true);
      expect(isDeclineButtonText('Do not consent')).toBe(true);
      expect(isDeclineButtonText('Do not use analytics cookies')).toBe(true);
      expect(isDeclineButtonText('Reject analytics cookies')).toBe(true);
      expect(isDeclineButtonText('Refuse non-essential cookies')).toBe(true);
      expect(isDeclineButtonText('Essential cookies only')).toBe(true);
      expect(isDeclineButtonText('Use necessary cookies only')).toBe(true);
    });

    it('matches multilingual decline buttons', () => {
      expect(isDeclineButtonText('Tout refuser')).toBe(true);
      expect(isDeclineButtonText('Alle ablehnen')).toBe(true);
      expect(isDeclineButtonText('Nur notwendige')).toBe(true);
      expect(isDeclineButtonText('Rechazar todo')).toBe(true);
      expect(isDeclineButtonText('Rechazar opcionales')).toBe(true);
      expect(isDeclineButtonText('Continuer sans accepter')).toBe(true);
      expect(isDeclineButtonText('Rifiuta tutto')).toBe(true);
    });

    it('matches buttons with linebreaks and tabs', () => {
      expect(isDeclineButtonText('\n  Decline optional cookies \n\t')).toBe(true);
      expect(isDeclineButtonText('  Reject all  \n')).toBe(true);
      expect(isDeclineButtonText('Continuer sans\naccepter')).toBe(true);
    });

    it('rejects accept buttons and unrelated text', () => {
      expect(isDeclineButtonText('Accept all cookies')).toBe(false);
      expect(isDeclineButtonText('Allow all')).toBe(false);
      expect(isDeclineButtonText('Accept')).toBe(false);
      expect(isDeclineButtonText('Agree')).toBe(false);
      expect(isDeclineButtonText('Sign Up')).toBe(false);
      expect(isDeclineButtonText('Submit')).toBe(false);
      expect(isDeclineButtonText('Allow all cookies')).toBe(false);
    });
  });

  describe('isManageOptionsButtonText', () => {
    it('matches manage options, settings, and preferences in multiple languages', () => {
      expect(isManageOptionsButtonText('Manage options')).toBe(true);
      expect(isManageOptionsButtonText('Manage preferences')).toBe(true);
      expect(isManageOptionsButtonText('Cookie settings')).toBe(true);
      expect(isManageOptionsButtonText('More options')).toBe(true);
      expect(isManageOptionsButtonText('Gérer mes choix')).toBe(true);
      expect(isManageOptionsButtonText('Einstellungen verwalten')).toBe(true);
      expect(isManageOptionsButtonText('Configurar')).toBe(true);
    });

    it('rejects accept or decline buttons', () => {
      expect(isManageOptionsButtonText('Accept all')).toBe(false);
      expect(isManageOptionsButtonText('Reject all')).toBe(false);
    });
  });

  describe('isSavePreferencesButtonText', () => {
    it('matches confirm choices, save preferences, and save & exit', () => {
      expect(isSavePreferencesButtonText('Confirm choices')).toBe(true);
      expect(isSavePreferencesButtonText('Save preferences')).toBe(true);
      expect(isSavePreferencesButtonText('Save & Exit')).toBe(true);
      expect(isSavePreferencesButtonText('Save choices')).toBe(true);
      expect(isSavePreferencesButtonText('Enregistrer mes choix')).toBe(true);
      expect(isSavePreferencesButtonText('Auswahl speichern')).toBe(true);
    });
  });

  describe('isDeclineButtonAttribute', () => {
    it('matches OneTrust, Cookiebot, and Usercentrics reject IDs', () => {
      expect(isDeclineButtonAttribute('onetrust-reject-all-handler')).toBe(true);
      expect(isDeclineButtonAttribute('CybotCookiebotDialogBodyButtonDecline')).toBe(true);
      expect(isDeclineButtonAttribute('btn-reject-all')).toBe(true);
      expect(isDeclineButtonAttribute('decline-cookies-btn')).toBe(true);
      expect(isDeclineButtonAttribute('uc-deny-all-button')).toBe(true);
    });

    it('rejects accept IDs', () => {
      expect(isDeclineButtonAttribute('onetrust-accept-btn-handler')).toBe(false);
      expect(isDeclineButtonAttribute('accept-all')).toBe(false);
    });
  });

  describe('KNOWN_DECLINE_SELECTORS', () => {
    it('includes OneTrust, Cookiebot, Google Funding Choices, and Instagram explicit selectors', () => {
      expect(KNOWN_DECLINE_SELECTORS).toContain('#onetrust-reject-all-handler');
      expect(KNOWN_DECLINE_SELECTORS).toContain('#CybotCookiebotDialogBodyButtonDecline');
      expect(KNOWN_DECLINE_SELECTORS).toContain('button.fc-cta-do-not-consent');
      expect(KNOWN_DECLINE_SELECTORS).toContain(
        'button[data-testid*="cookie-policy-manage-dialog-decline-button"]'
      );
    });
  });
});
