import { createQuery } from '@tanstack/svelte-query';
import { getAttributeDefinitions } from '$lib/services/attributes.service';
import { queryKeys } from './keys';
import { STALE_TIME_MS } from '$lib/config/constants';

export const createAttributeDefinitionsQuery = () =>
	createQuery( () => ({
		queryKey  : queryKeys.attributes.list(),
		queryFn   : getAttributeDefinitions,
		staleTime : STALE_TIME_MS * 4,
	}) );
