export interface Brand {
	id           : string;
	name         : string;
	slug         : string;
	description? : string | null;
	isActive?    : boolean;
	_count?      : {
		products : number;
	};
}
