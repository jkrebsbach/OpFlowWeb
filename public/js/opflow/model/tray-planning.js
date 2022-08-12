define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

    // Private members
    function trayPlanning() {
        return {
        };
    }

    // Public API
    return {
        
        getTrayPlanning: function (trayPlanId, specialtyId, successCallback) {
            opflowXhr.get(
                '/api/trayplan/trayplan/' + trayPlanId + '?' + $.param({
                    specialtyId: specialtyId
                }),
                {
                },
                successCallback
            );
        },

        filterTrayPlanning: function (trayPlanId, specialtyId, 
            instrumentCategoryId, instrumentTypeId, trayId, instrumentId, cardCategoryId,
            successCallback) {
            opflowXhr.post(
                '/api/trayplan/filter',
                {
                    trayPlanId: trayPlanId,
                    specialtyId: specialtyId,
                    instrumentCategoryId: instrumentCategoryId,
                    instrumentTypeId: instrumentTypeId,
                    trayId: trayId,
                    instrumentId: instrumentId,
                    cardCategoryId: cardCategoryId
                },
                successCallback
            );
        },

        updateTrayPlan: function (trayPlanId, planName, specialtyId, instruments, details, excessTrays, successCallback) {
            opflowXhr.post(
                '/api/trayplan/trayplan/' + trayPlanId,
                {
                    PlanName: planName,
                    SpecialtyID: specialtyId,
                    Instruments: instruments,
                    Details: details,
                    ExcessTrays: excessTrays
                },
                successCallback
            );
        }
    };
});