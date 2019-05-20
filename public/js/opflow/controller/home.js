 /**
 * /home.html page.
 */
define(['jquery',
        'handlebars',
        'text!opflow/view/home/admin-link-template.html',
        'text!opflow/view/home/default-link-template.html',
        'text!opflow/view/home/vendor-link-template.html'],
    function (
        $,
        hbr,
        adminLinkTemplate,
        defaultLinkTemplate,
        vendorLinkTemplate
        ) {

        var compiledAdmin = hbr.compile(adminLinkTemplate);
        var compiledDefault = hbr.compile(defaultLinkTemplate);
        var compiledVendor = hbr.compile(vendorLinkTemplate);

        var init = function () {
            initPage();
        };

        var initPage = function() {
            if (OpFlow.AuthorizedUser.IsVendorRep == null) {
                setTimeout(initPage, 250);
                return;
            }

            // vendor has special view
            if (OpFlow.AuthorizedUser.IsAdmin) {
                $('#link-pnl').html(compiledAdmin());
            } else if (OpFlow.AuthorizedUser.IsVendorRep) {
                $('#link-pnl').html(compiledVendor());
            } else {
                $('#link-pnl').html(compiledDefault());
            }
        };
        
        // Initialize the page.
        init();

        // Public API
        return {};
    });