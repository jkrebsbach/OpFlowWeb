define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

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
        new: function () {
            return procedure();
        },

        /**
         * Return URL to patient position image.
         * @param patientPositionId
         */
        patientPositionUrl: function (patientPositionId) {
            return OpFlow.ApiBaseUrl + '/api/image/patientPosition?patientPositionId=' + patientPositionId;
        }
    };
});