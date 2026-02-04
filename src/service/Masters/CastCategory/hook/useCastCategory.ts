// hook/useCastCategory.ts

import { useState, useCallback, useEffect } from 'react';
import { CastCategoryData, CastCategoryHookReturn } from '../interface/CastCategoryInterfaces';
import { apiService } from '../../../../services/api';
import { message } from 'antd';

export const useCastCategory = (): CastCategoryHookReturn => {
    const [categories, setCategories] = useState<CastCategoryData[]>([]);
    const [data, setData] = useState<CastCategoryData>({
        categoryCode: '',
        categoryName: '',
    });

    const fetchCategories = useCallback(async () => {
        try {
            const response = await apiService.getCastCategories();
            if (response.success && response.data) {
                // Map API response (id, name) to frontend model (categoryCode, categoryName)
                const mapped = response.data.map((item: any) => ({
                    categoryCode: item.id.toString(),
                    categoryName: item.name || item.castcategory // Handle both casing
                }));
                setCategories(mapped);
            }
        } catch (error) {
            console.error('Failed to fetch categories:', error);
            message.error('Failed to load categories');
        }
    }, []);

    useEffect(() => {
        fetchCategories();
    }, [fetchCategories]);

    const updateCategoryCode = (value: string) => {
        setData((prev) => ({ ...prev, categoryCode: value }));
    };

    const updateCategoryName = (value: string) => {
        setData((prev) => ({ ...prev, categoryName: value }));
    };

    const save = async () => {
        if (!data.categoryCode || !data.categoryName) {
            message.warning('Please enter both Code and Name');
            return;
        }

        const id = parseInt(data.categoryCode, 10);
        if (isNaN(id)) {
            message.error('Category Code must be a number');
            return;
        }

        try {
            // Check if exists in current list to decide Create vs Update
            const exists = categories.find((c) => c.categoryCode === data.categoryCode);

            if (exists) {
                const response = await apiService.updateCastCategory(id, { name: data.categoryName });
                if (response.success) {
                    message.success('Category updated successfully');
                    fetchCategories();
                    reset();
                } else {
                    message.error(response.message || 'Failed to update category');
                }
            } else {
                const response = await apiService.createCastCategory({ id, name: data.categoryName });
                if (response.success) {
                    message.success('Category created successfully');
                    fetchCategories();
                    reset();
                } else {
                    message.error(response.message || 'Failed to create category');
                }
            }
        } catch (error: any) {
            message.error(error.message || 'An error occurred while saving');
        }
    };

    const reset = () => {
        setData({
            categoryCode: '',
            categoryName: '',
        });
    };

    const deleteCategory = async (code: string) => {
        const id = parseInt(code, 10);
        try {
            const response = await apiService.deleteCastCategory(id);
            if (response.success) {
                message.success('Category deleted successfully');
                fetchCategories();
            } else {
                message.error(response.message || 'Failed to delete category');
            }
        } catch (error: any) {
            message.error(error.message || 'Error deleting category');
        }
    };

    const editCategory = (category: CastCategoryData) => {
        setData(category);
    };

    return {
        data,
        categories,
        updateCategoryCode,
        updateCategoryName,
        save,
        reset,
        deleteCategory,
        editCategory,
    };
};
