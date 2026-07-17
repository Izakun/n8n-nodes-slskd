import {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestMethods,
	IHttpRequestOptions,
	INodeExecutionData,
	INodeType,
	INodeTypeDescription,
	JsonObject,
	NodeApiError,
	NodeConnectionTypes,
	NodeOperationError,
} from 'n8n-workflow';

export class Slskd implements INodeType {
	description: INodeTypeDescription = {
		displayName: 'Slskd',
		name: 'slskd',
		icon: { light: 'file:slskd.svg', dark: 'file:slskd.dark.svg' },
		group: ['transform'],
		version: 1,
		subtitle: '={{$parameter["operation"] + " : " + $parameter["resource"]}}',
		description: 'Search and manage transfers on a slskd (Soulseek) instance',
		defaults: { name: 'slskd' },
		usableAsTool: true,
		inputs: [NodeConnectionTypes.Main],
		outputs: [NodeConnectionTypes.Main],
		credentials: [{ name: 'slskdApi', required: true }],
		properties: [
			{
				displayName: 'Resource',
				name: 'resource',
				type: 'options',
				noDataExpression: true,
				options: [
					{ name: 'Application', value: 'application' },
					{ name: 'Search', value: 'search' },
					{ name: 'Transfer', value: 'transfer' },
				],
				default: 'search',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['search'] } },
				options: [
					{ name: 'Get', value: 'get', action: 'Get a search' },
					{ name: 'Get Many', value: 'getMany', action: 'Get many searches' },
					{ name: 'Start', value: 'start', action: 'Start a search' },
				],
				default: 'getMany',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['transfer'] } },
				options: [
					{ name: 'Get Downloads', value: 'getDownloads', action: 'Get the downloads' },
				],
				default: 'getDownloads',
			},
			{
				displayName: 'Operation',
				name: 'operation',
				type: 'options',
				noDataExpression: true,
				displayOptions: { show: { resource: ['application'] } },
				options: [{ name: 'Get State', value: 'getState', action: 'Get the application state' }],
				default: 'getState',
			},
			{
				displayName: 'Search ID',
				name: 'searchId',
				type: 'string',
				default: '',
				required: true,
				displayOptions: { show: { resource: ['search'], operation: ['get'] } },
			},
			{
				displayName: 'Search Text',
				name: 'searchText',
				type: 'string',
				default: '',
				required: true,
				displayOptions: { show: { resource: ['search'], operation: ['start'] } },
			},
		],
	};

	async execute(this: IExecuteFunctions): Promise<INodeExecutionData[][]> {
		const items = this.getInputData();
		const returnData: INodeExecutionData[] = [];

		for (let i = 0; i < items.length; i++) {
			try {
				const credentials = await this.getCredentials('slskdApi', i);
				const baseURL = (credentials.baseUrl as string).replace(/\/+$/, '');
				const resource = this.getNodeParameter('resource', i) as string;
				const operation = this.getNodeParameter('operation', i) as string;
				const param = <T>(name: string, fallback?: T) =>
					this.getNodeParameter(name, i, fallback as T) as T;

				const request = (method: IHttpRequestMethods, url: string, body?: IDataObject) =>
					this.helpers.httpRequestWithAuthentication.call(this, 'slskdApi', {
						method,
						baseURL,
						url,
						body,
						json: true,
					} as IHttpRequestOptions);

				const handlers: Record<string, () => Promise<unknown>> = {
					'application:getState': () => request('GET', '/api/v0/application'),
					'search:getMany': () => request('GET', '/api/v0/searches'),
					'search:get': () => request('GET', `/api/v0/searches/${param<string>('searchId')}`),
					'search:start': () =>
						request('POST', '/api/v0/searches', { searchText: param<string>('searchText') }),
					'transfer:getDownloads': () => request('GET', '/api/v0/transfers/downloads'),
				};

				const handler = handlers[`${resource}:${operation}`];
				if (!handler) {
					throw new NodeOperationError(
						this.getNode(),
						`Unsupported operation: ${resource} / ${operation}`,
						{ itemIndex: i },
					);
				}

				const response = await handler();
				if (Array.isArray(response)) {
					for (const element of response) {
						returnData.push({ json: element as IDataObject, pairedItem: { item: i } });
					}
				} else {
					returnData.push({ json: response as IDataObject, pairedItem: { item: i } });
				}
			} catch (error) {
				if (this.continueOnFail()) {
					returnData.push({ json: { error: (error as Error).message }, pairedItem: { item: i } });
					continue;
				}
				throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex: i });
			}
		}

		return [returnData];
	}
}
