/**
 * Sentry SDK'sından yalnızca kullanılan parçalar. Bu dosya error-monitoring.ts tarafından dinamik
 * import edilir; adlandırılmış içe aktarma sayesinde oturum kaydı, geri bildirim vb. pakete girmez.
 */
export { captureException, init } from '@sentry/angular';
