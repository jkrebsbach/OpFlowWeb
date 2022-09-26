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
            cardCategoryId, procProfileId, cptId,
            trayId, instrumentCategoryId, instrumentTypeId, instrumentId, 
            successCallback) {
            opflowXhr.post(
                '/api/trayplan/filter',
                {
                    trayPlanId: trayPlanId,
                    specialtyId: specialtyId,
                    cardCategoryId: cardCategoryId,
                    procProfileId: procProfileId,
                    cptId: cptId,
                    trayId: trayId,
                    instrumentCategoryId: instrumentCategoryId,
                    instrumentTypeId: instrumentTypeId,
                    instrumentId: instrumentId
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