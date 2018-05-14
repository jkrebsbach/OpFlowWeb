define(['jquery', 'opflow/model/opflowxhr'], function($, opflowXhr) {

    // Private members
    function procedure() {
        return {
            ProcedureId: null
        };
    }

    // Public API
    return {

        /**
         * Returns an empty Procedure object.
         * @return Card
         */
        new: function() {
            return procedure();
        },

        /**
         * Passes a list of all procedures to the success callback.
         * @param specialtyId
         * @param successCallback
         */
        find: function (successCallback) {
            opflowXhr.get(
                '/api/Procedure',
                {
                },
                successCallback
            );
        },

        /**
         * Passes a list of procedures belonging to the specified specialtyId to the success callback.
         * @param specialtyId
         * @param successCallback
         */
        findBySpecialtyId: function(specialtyId, successCallback) {
            opflowXhr.get(
                '/api/Procedure',
                {
                    specialtyId: specialtyId
                },
                successCallback
            );
        }
    };
});