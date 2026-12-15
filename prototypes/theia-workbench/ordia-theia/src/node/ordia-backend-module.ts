import { ContainerModule } from '@theia/core/shared/inversify';
import { BackendApplicationContribution } from '@theia/core/lib/node/backend-application';
import { OrdiaProxy } from './ordia-proxy.js';

export default new ContainerModule(bind => {
  bind(OrdiaProxy).toSelf().inSingletonScope();
  bind(BackendApplicationContribution).toService(OrdiaProxy);
});
