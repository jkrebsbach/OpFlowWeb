 /**
 * /home.html page.
 */
define(['jquery',
        'handlebars',
        'text!opflow/view/home/default-link-template.html',
        'text!opflow/view/home/vendor-link-template.html'],
    function (
        $,
        hbr,
        defaultLinkTemplate,
        vendorLinkTemplate
        ) {

        var compiledDefault = hbr.compile(defaultLinkTemplate);
        var compiledVendor = hbr.compile(vendorLinkTemplate);

        var init = function () {
            initPage();
        };

        var initPage = function() {
            if (OpFlow.AuthorizedUser.RoleID == null) {
                setTimeout(initPage, 250);
                return;
            }

            // vendor has special view
            if (OpFlow.AuthorizedUser.RoleID == 10) {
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