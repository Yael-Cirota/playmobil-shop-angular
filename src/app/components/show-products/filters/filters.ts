import { ChangeDetectorRef, Component, EventEmitter, inject, OnInit, Output } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CheckboxModule } from 'primeng/checkbox';
import { CategoryService } from '../../../services/category-service';
import { SearchService } from '../../../services/search-service';
import { InputTextModule } from 'primeng/inputtext';
import { IconFieldModule } from 'primeng/iconfield';
import { InputIconModule } from 'primeng/inputicon';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
import { SliderModule } from 'primeng/slider';
import { TagModule } from 'primeng/tag';
import { CategoryModel } from '../../../models/category-model';
import { InputGroupModule } from 'primeng/inputgroup';
import { ProductFilters } from '../../../models/product-filters';
import { ProductModel } from '../../../models/product-model';

@Component({
  selector: 'app-filters',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    CheckboxModule,
    InputTextModule,
    IconFieldModule,
    InputIconModule,
    ButtonModule,
    CardModule,
    DividerModule,
    SliderModule,
    TagModule,
    InputGroupModule,
  ],
  templateUrl: './filters.html',
  styleUrls: ['./filters.scss'],
})
export class Filters implements OnInit {
  @Output() filtersChange = new EventEmitter<ProductFilters>();
  @Output() semanticResults = new EventEmitter<ProductModel[]>();

  search: string = '';
  sortBy: ProductFilters['sort'] = 'name';
  sortDirection: ProductFilters['sortDirection'] = 'asc';

  categoryService = inject(CategoryService);
  private searchService = inject(SearchService);
  private cdr = inject(ChangeDetectorRef);
  categories: CategoryModel[] = [];
  selectedCategoriesIds: number[] = [];

  readonly minLimit = 0;
  readonly maxLimit = 130;

  rangeValues: number[] = [this.minLimit, this.maxLimit];
  private priceTouched = false;

  ngOnInit() {
    this.categoryService.getCategories().subscribe({
      next: (res) => {
        this.categories = res;
        this.cdr.detectChanges();
      },
      error: () => {
        this.categories = [];
      },
    });
  }

  onSearch() {
    const query = this.search.trim();
    if (query) {
      this.searchService.search(query).subscribe({
        next: (response) => {
          const results = Array.isArray(response?.results) ? response.results : [];
          const products: ProductModel[] = results
            .map((item: any) => {
              const p = item?.product ?? item;
              if (!p?.name) return null;
              return {
                id: Number(p.id ?? 0),
                name: String(p.name ?? ''),
                description: String(p.description ?? ''),
                price: Number(p.price ?? 0),
                categoryName: String(p.category ?? p.categoryName ?? ''),
                categoryId: Number(p.categoryId ?? 0),
                imageUrl: String(p.imageUrl ?? ''),
                isAvailable: Boolean(p.inStock ?? p.isAvailable ?? true),
              } as ProductModel;
            })
            .filter((p): p is ProductModel => !!p);
          this.semanticResults.emit(products);
        },
        error: () => {
          this.semanticResults.emit([]);
        },
      });
    } else {
      this.semanticResults.emit(null!);
      this.emitFilters();
    }
  }

  onCategoryChange() {
    this.emitFilters();
  }

  onPriceChange(values: number[]) {
    if (!values || values.length !== 2) {
      return;
    }
    this.priceTouched = true;
    this.rangeValues = values;
    this.emitFilters();
  }

  onSortChange(sortBy: ProductFilters['sort'], sortDirection: ProductFilters['sortDirection']) {
    this.sortBy = sortBy;
    this.sortDirection = sortDirection;
    this.emitFilters();
  }

  private emitFilters() {

    const [minRange, maxRange] = this.rangeValues;

    const filters: ProductFilters = {
      description: this.search.trim() || undefined,
      categoryIds: this.selectedCategoriesIds.length ? this.selectedCategoriesIds : undefined,
      minPrice: this.priceTouched ? minRange : undefined,
      maxPrice: this.priceTouched ? maxRange : undefined,
      sort: this.sortBy,
      sortDirection: this.sortDirection,
    };

    this.filtersChange.emit(filters);
  }
}
