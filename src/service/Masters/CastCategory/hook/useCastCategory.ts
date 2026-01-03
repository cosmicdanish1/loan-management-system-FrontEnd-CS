// hook/useCastCategory.ts

import { useState, useCallback } from 'react';
import { CastCategoryData, CastCategoryHookReturn } from '../interface/CastCategoryInterfaces';

const initialCategories: CastCategoryData[] = [
    { categoryCode: '001', categoryName: 'General' },
    { categoryCode: '002', categoryName: 'OBC' },
    { categoryCode: '003', categoryName: 'SC' },
    { categoryCode: '004', categoryName: 'ST' },
];

export const useCastCategory = (): CastCategoryHookReturn => {
    const [categories, setCategories] = useState<CastCategoryData[]>(initialCategories);
    const [data, setData] = useState<CastCategoryData>({
        categoryCode: '',
        categoryName: '',
    });

    const updateCategoryCode = (value: string) => {
        setData((prev) => ({ ...prev, categoryCode: value }));
    };

    const updateCategoryName = (value: string) => {
        setData((prev) => ({ ...prev, categoryName: value }));
    };

    const save = () => {
        if (!data.categoryCode || !data.categoryName) return;

        setCategories((prev) => {
            const exists = prev.find((c) => c.categoryCode === data.categoryCode);
            if (exists) {
                return prev.map((c) => (c.categoryCode === data.categoryCode ? data : c));
            }
            return [...prev, data];
        });
        reset();
    };

    const reset = () => {
        setData({
            categoryCode: '',
            categoryName: '',
        });
    };

    const deleteCategory = (code: string) => {
        setCategories((prev) => prev.filter((c) => c.categoryCode !== code));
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
