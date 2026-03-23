export type SampleItem = {
	id: string;
	name: string;
	createdAt: string;
};

export type CreateSampleInput = {
	name: string;
};

export type UpdateSampleInput = Partial<Pick<CreateSampleInput, "name">>;

export type SampleListFilters = {
	search?: string;
	limit?: number;
	offset?: number;
};
