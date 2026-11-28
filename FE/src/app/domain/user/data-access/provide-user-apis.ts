import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';

import { AccountApi } from './account-api';
import { AccountHttpApi } from './account-http-api';
import { AuthApi } from './auth-api';
import { AuthHttpApi } from './auth-http-api';

export const provideUserApis = (): EnvironmentProviders =>
  makeEnvironmentProviders([
    { provide: AuthApi, useClass: AuthHttpApi },
    { provide: AccountApi, useClass: AccountHttpApi },
  ]);
