define(['jquery', 'opflow/model/opflowxhr'], function ($, opflowXhr) {

// Private members
function home() {
    return {
    };
}

// Public API
    return {
        getImplementationAttachment: function (attachmentId, successCallback) {
            opflowXhr.getFile(
                '/api/trayproposal/implementationAttachment?' + $.param({
                    attachmentId: attachmentId
                }),
                {
                },
                successCallback
            );
        },

        getTrayRationalization: function (successCallback) {
            opflowXhr.get(
                '/api/trayproposal/trayRationalization',
                {
                },
                successCallback
            );
        }
    };
});