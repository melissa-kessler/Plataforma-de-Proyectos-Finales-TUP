import type { PaginationDto } from './dto/pagination.dto';
import { paginate } from './pagination';

describe('paginate', () => {
  const dto = (page: number, limit: number) =>
    ({ page, limit }) as PaginationDto;

  it('should be defined', () => {
    expect(paginate).toBeDefined();
  });

  it('should return the data and meta of the first page', () => {
    const result = paginate(['a', 'b'], 5, dto(1, 2));

    expect(result).toEqual({
      data: ['a', 'b'],
      meta: {
        total: 5,
        page: 1,
        limit: 2,
        totalPages: 3,
        hasNextPage: true,
        hasPreviousPage: false,
      },
    });
  });

  it('should have next and previous page on a middle page', () => {
    const { meta } = paginate(['c', 'd'], 5, dto(2, 2));

    expect(meta.hasNextPage).toEqual(true);
    expect(meta.hasPreviousPage).toEqual(true);
  });

  it('should not have next page on the last page', () => {
    const { meta } = paginate(['e'], 5, dto(3, 2));

    expect(meta.hasNextPage).toEqual(false);
    expect(meta.hasPreviousPage).toEqual(true);
  });

  it('should not add an extra page when total is a multiple of limit', () => {
    const { meta } = paginate(['c', 'd'], 4, dto(2, 2));

    expect(meta.totalPages).toEqual(2);
    expect(meta.hasNextPage).toEqual(false);
  });

  it('should return zero pages when there are no results', () => {
    const { meta } = paginate([], 0, dto(1, 10));

    expect(meta.totalPages).toEqual(0);
    expect(meta.hasNextPage).toEqual(false);
    expect(meta.hasPreviousPage).toEqual(false);
  });

  it('should not have previous page when there are no results on a later page', () => {
    const { meta } = paginate([], 0, dto(3, 10));

    expect(meta.hasPreviousPage).toEqual(false);
  });

  it('should have previous page when the page is out of range', () => {
    const { meta } = paginate([], 5, dto(10, 2));

    expect(meta.hasNextPage).toEqual(false);
    expect(meta.hasPreviousPage).toEqual(true);
  });
});