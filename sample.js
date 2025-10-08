import { useState, useMemo, useEffect, useRef } from 'react';
import { isDebugging } from '../../../page-builder/Utils/DebugHelper/DebugHelper';
import { Console } from '../../../flow-builder/utils/console';
/**
 * @param {import('../../../flow-builder/types').PageBuilderResponseData} pageConfig
 * @param {{}} FormData
 * @returns {import('../../../page-builder/components/FormPage/FormPage').ExternalPageDataToolProps}
 */
export const usePageData = (pageConfig, FormData = {}) => {
    
    const defValPageData = useMemo(() => {
        const defaults = {};
        pageConfig?.components?.forEach((componentConfig) => {
            // @ts-ignore
            if (componentConfig.properties?.defaultValue !== undefined) {
                // @ts-ignore
                defaults[componentConfig.key] = componentConfig.properties.defaultValue;
            } else {
                if (componentConfig.type == 'INPUT_TIME'){
                    defaults[componentConfig.key] = 1;
                }
            }
        });
        return defaults;
    }, [pageConfig?.components]);

    // Generate empty values based on default value types
    const emptyValPageData = useMemo(() => {
        const defaults = {};
        pageConfig?.components?.forEach((componentConfig) => {
            // @ts-ignore
            if (componentConfig.properties?.defaultValue !== undefined) {
                // @ts-ignore
                const defaultValue = componentConfig.properties.defaultValue;
                
                if (Array.isArray(defaultValue)) {
                    defaults[componentConfig.key] = [];
                } else if (typeof defaultValue === 'object' && defaultValue !== null) {
                    defaults[componentConfig.key] = {};
                } else if (typeof defaultValue === 'string') {
                    defaults[componentConfig.key] = '';
                } else if (typeof defaultValue === 'number') {
                    defaults[componentConfig.key] = 0;
                } else if (typeof defaultValue === 'boolean') {
                    defaults[componentConfig.key] = false;
                } else {
                    // Fallback for other types 
                    Console.log(`NULL DETECTED ON ${componentConfig.key}`);
                    defaults[componentConfig.key] = null;
                }
            }
        });
        return defaults;
    }, [pageConfig?.components]);

    const oldPageConfigRecidStr = useRef('');
    const [PageData, setPageData] = useState(defValPageData);
    useEffect(() => {
        if (oldPageConfigRecidStr.current == pageConfig.recid)
            return
        
        setPageData(defValPageData);
        oldPageConfigRecidStr.current = pageConfig.recid
        const allConfigKeys = pageConfig.components.map(item => item.key);
        
        // @ts-ignore
        const targetData = FormData?.ctx?.[pageConfig.pageVariable];

        if (targetData) {
            Object.entries(targetData).forEach(([key, value]) => {
                if (allConfigKeys.includes(key))
                    updateField(key, value);

            });
        } else {
            if (isDebugging())
                Console.warn(`No data found for FormData.ctx.${pageConfig.pageVariable}`);
        }
    }, [pageConfig?.recid, FormData])

    const updateField = (key, value) => {
        setPageData(prev => ({
            ...prev,
            [key]: value
        }));
    };

    const updateFields = (updates) => {
        setPageData(prev => ({
            ...prev,
            ...updates
        }));
    };

    const getField = (key) => {
        return PageData[key];
    };

    const resetToDefaults = () => {
        setPageData(defValPageData);
    };

    const resetToEmpty = () => {
        setPageData(emptyValPageData);
    };

    // Clear specific field
    const clearField = (key) => {
        const componentConfig = pageConfig?.components?.find(c => c.key === key);
        // @ts-ignore
        if (componentConfig?.properties?.defaultValue !== undefined) {
            // @ts-ignore
            const defaultValue = componentConfig.properties.defaultValue;
            
            if (Array.isArray(defaultValue)) {
                updateField(key, []);
            } else if (typeof defaultValue === 'object' && defaultValue !== null) {
                updateField(key, {});
            } else if (typeof defaultValue === 'string') {
                updateField(key, '');
            } else if (typeof defaultValue === 'number') {
                updateField(key, 0);
            } else if (typeof defaultValue === 'boolean') {
                updateField(key, false);
            } else {
                updateField(key, null);
            }
        }
    };

    return {
        // State
        PageData,
        defValPageData,
        emptyValPageData,
        
        // Getters
        getField,
        
        // Setters
        setPageData,
        updateField,
        updateFields,
        
        // Utilities
        resetToDefaults,
        resetToEmpty,
        clearField
    };
};
