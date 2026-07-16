import {
	IAuthenticateGeneric,
	ICredentialTestRequest,
	ICredentialType,
	INodeProperties,
} from 'n8n-workflow';

export class SlskdApi implements ICredentialType {
	name = 'slskdApi';

	displayName = 'Slskd API';

	icon = 'file:slskd.svg' as const;

	documentationUrl = 'https://github.com/slskd/slskd/blob/master/docs/api.md';

	properties: INodeProperties[] = [
		{
			displayName: 'Base URL',
			name: 'baseUrl',
			type: 'string',
			default: 'http://slskd:5030',
			required: true,
			description: 'Base URL of the slskd instance (e.g. http://slskd:5030). No trailing slash.',
		},
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'slskd API key (configured under web.authentication.api_keys)',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				'X-API-Key': '={{$credentials.apiKey}}',
			},
		},
	};

	test: ICredentialTestRequest = {
		request: {
			baseURL: '={{$credentials.baseUrl}}',
			url: '/api/v0/application',
		},
	};
}
