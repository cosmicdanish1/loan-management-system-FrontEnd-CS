// hook/useCastCategory.ts

import { useState, useCallback, useEffect } from 'react';
import { CastCategoryData, CastCategoryHookReturn } from '../interface/CastCategoryInterfaces';
import { apiService } from '../../../../services/api';

const notify = async (type: 'info' | 'warning' | 'error', title: string, msg: string, detail: string) => {
    if ((window as any).electronAPI?.showMessageBox) {
        await (window as any).electronAPI.showMessageBox({ type, title, message: msg, detail, buttons: ['OK'], defaultId: 0 });
    } else {
        alert(`[${type.toUpperCase()}] ${msg}\n\n${detail}`);
    }
};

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
                const raw = Array.isArray(response.data) ? response.data : [];
                const mapped = raw.map((item: any) => ({
                    categoryCode: item.id.toString(),
                    categoryName: item.name || item.castcategory || ''
                }));
                setCategories(mapped);
            }
        } catch (error) {
            console.error('Failed to fetch categories:', error);
            notify('error', 'Load Error', 'Failed to Load Categories', 'Could not retrieve category list. Please refresh and try again.');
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
            await notify('warning', 'Input Validation Error', 'Code and Name Required', 'Please enter both Category Code and Category Name before saving.');
            return;
        }

        const id = parseInt(data.categoryCode, 10);
        if (isNaN(id)) {
            await notify('warning', 'Input Validation Error', 'Invalid Category Code', 'Category Code must be a numeric value.');
            return;
        }

        try {
            const exists = categories.find((c) => c.categoryCode === data.categoryCode);

            if (exists) {
                const response = await apiService.updateCastCategory(id, { name: data.categoryName });
                if (response.success) {
                    await notify('info', 'electron-react-ts', 'Cast Category Updated!',
                        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                        `CODE   : ${data.categoryCode}\n` +
                        `NAME   : ${data.categoryName}\n` +
                        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                        `✓ Updated in cast_category`
                    );
                    fetchCategories();
                    reset();
                } else {
                    await notify('error', 'Category Error', 'Failed to Update Category', response.message || 'An unexpected error occurred.');
                }
            } else {
                const response = await apiService.createCastCategory({ id, name: data.categoryName });
                if (response.success) {
                    await notify('info', 'electron-react-ts', 'Cast Category Created!',
                        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                        `CODE   : ${data.categoryCode}\n` +
                        `NAME   : ${data.categoryName}\n` +
                        `━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n` +
                        `✓ Saved to cast_category`
                    );
                    fetchCategories();
                    reset();
                } else {
                    await notify('error', 'Category Error', 'Failed to Create Category', response.message || 'An unexpected error occurred.');
                }
            }
        } catch (error: any) {
            await notify('error', 'System Connection Error', 'Unable to Connect to Server', `Technical details: ${error.message}`);
        }
    };

    const reset = () => {
        setData({ categoryCode: '', categoryName: '' });
    };

    const deleteCategory = async (code: string) => {
        const id = parseInt(code, 10);
        try {
            const response = await apiService.deleteCastCategory(id);
            if (response.success) {
                await notify('info', 'electron-react-ts', 'Category Deleted', `Category code ${code} has been removed from cast_category.`);
                fetchCategories();
            } else {
                await notify('error', 'Delete Error', 'Failed to Delete Category', response.message || 'An unexpected error occurred.');
            }
        } catch (error: any) {
            await notify('error', 'System Connection Error', 'Unable to Connect to Server', `Technical details: ${error.message}`);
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
